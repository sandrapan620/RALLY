


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


CREATE SCHEMA IF NOT EXISTS "public";


ALTER SCHEMA "public" OWNER TO "pg_database_owner";


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE TYPE "public"."assignment_status" AS ENUM (
    'assigned',
    'dropped',
    'replaced',
    'completed',
    'no_show'
);


ALTER TYPE "public"."assignment_status" OWNER TO "postgres";


CREATE TYPE "public"."check_method" AS ENUM (
    'qr',
    'code',
    'manual'
);


ALTER TYPE "public"."check_method" OWNER TO "postgres";


CREATE TYPE "public"."check_type" AS ENUM (
    'in',
    'out'
);


ALTER TYPE "public"."check_type" OWNER TO "postgres";


CREATE TYPE "public"."conversation_kind" AS ENUM (
    'group_channel',
    'announcements',
    'org_broadcast',
    'direct'
);


ALTER TYPE "public"."conversation_kind" OWNER TO "postgres";


CREATE TYPE "public"."escalation_target" AS ENUM (
    'none',
    'manager',
    'emergency_response'
);


ALTER TYPE "public"."escalation_target" OWNER TO "postgres";


CREATE TYPE "public"."incident_severity" AS ENUM (
    'low',
    'medium',
    'high',
    'critical'
);


ALTER TYPE "public"."incident_severity" OWNER TO "postgres";


CREATE TYPE "public"."incident_status" AS ENUM (
    'submitted',
    'under_review',
    'in_progress',
    'resolved',
    'dismissed'
);


ALTER TYPE "public"."incident_status" OWNER TO "postgres";


CREATE TYPE "public"."member_role" AS ENUM (
    'volunteer',
    'lead',
    'manager',
    'admin',
    'worker'
);


ALTER TYPE "public"."member_role" OWNER TO "postgres";


CREATE TYPE "public"."membership_status" AS ENUM (
    'requested',
    'approved',
    'rejected',
    'removed'
);


ALTER TYPE "public"."membership_status" OWNER TO "postgres";


CREATE TYPE "public"."message_kind" AS ENUM (
    'text',
    'voice',
    'system'
);


ALTER TYPE "public"."message_kind" OWNER TO "postgres";


CREATE TYPE "public"."offer_status" AS ENUM (
    'sent',
    'accepted',
    'declined',
    'held',
    'confirmed',
    'withdrawn'
);


ALTER TYPE "public"."offer_status" OWNER TO "postgres";


CREATE TYPE "public"."push_platform" AS ENUM (
    'ios',
    'android',
    'web'
);


ALTER TYPE "public"."push_platform" OWNER TO "postgres";


CREATE TYPE "public"."replacement_status" AS ENUM (
    'open',
    'held',
    'confirmed',
    'cancelled',
    'expired'
);


ALTER TYPE "public"."replacement_status" OWNER TO "postgres";


CREATE TYPE "public"."task_priority" AS ENUM (
    'low',
    'medium',
    'high',
    'urgent'
);


ALTER TYPE "public"."task_priority" OWNER TO "postgres";


CREATE TYPE "public"."task_status" AS ENUM (
    'todo',
    'in_progress',
    'done',
    'blocked'
);


ALTER TYPE "public"."task_status" OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."rls_auto_enable"() RETURNS "event_trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'pg_catalog'
    AS $$
DECLARE
  cmd record;
  tbl name;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        SELECT c.relname INTO tbl FROM pg_catalog.pg_class c WHERE c.oid = cmd.objid;
        EXECUTE format('alter table if exists %I.%I enable row level security', cmd.schema_name, tbl);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$$;


ALTER FUNCTION "public"."rls_auto_enable"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public'
    AS $$
begin new.updated_at = now(); return new; end $$;


ALTER FUNCTION "public"."set_updated_at"() OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."audit_log" (
    "id" bigint NOT NULL,
    "org_id" "uuid",
    "event_id" "uuid",
    "actor_id" "uuid",
    "table_name" "text" NOT NULL,
    "row_id" "uuid",
    "action" "text" NOT NULL,
    "before" "jsonb",
    "after" "jsonb",
    "at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."audit_log" OWNER TO "postgres";


ALTER TABLE "public"."audit_log" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "public"."audit_log_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."check_events" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "assignment_id" "uuid" NOT NULL,
    "type" "public"."check_type" NOT NULL,
    "method" "public"."check_method" NOT NULL,
    "venue_code_id" "uuid",
    "recorded_by" "uuid",
    "at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."check_events" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."conversation_members" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "conversation_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "last_read_at" timestamp with time zone,
    "muted" boolean DEFAULT false NOT NULL,
    "joined_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."conversation_members" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."conversations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid",
    "kind" "public"."conversation_kind" NOT NULL,
    "group_id" "uuid",
    "title" "text",
    "external_id" "text",
    "created_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "conversations_check" CHECK ((("kind" <> 'group_channel'::"public"."conversation_kind") OR ("group_id" IS NOT NULL))),
    CONSTRAINT "conversations_check1" CHECK ((("kind" = 'org_broadcast'::"public"."conversation_kind") OR ("event_id" IS NOT NULL)))
);


ALTER TABLE "public"."conversations" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."events" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "starts_at" timestamp with time zone NOT NULL,
    "ends_at" timestamp with time zone NOT NULL,
    "timezone" "text" DEFAULT 'America/Los_Angeles'::"text" NOT NULL,
    "join_code" "text" DEFAULT "upper"("substr"("encode"("extensions"."gen_random_bytes"(6), 'hex'::"text"), 1, 6)) NOT NULL,
    "settings" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "events_check" CHECK (("ends_at" > "starts_at"))
);


ALTER TABLE "public"."events" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."group_members" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "group_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "joined_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."group_members" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."groups" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "venue_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "lead_user_id" "uuid",
    "invite_code" "text" DEFAULT "upper"("substr"("encode"("extensions"."gen_random_bytes"(6), 'hex'::"text"), 1, 6)) NOT NULL,
    "created_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."groups" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."incident_media" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "incident_id" "uuid" NOT NULL,
    "storage_path" "text" NOT NULL,
    "uploaded_by" "uuid",
    "delete_after" timestamp with time zone NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."incident_media" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."incident_number_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."incident_number_seq" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."incident_updates" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "incident_id" "uuid" NOT NULL,
    "status" "public"."incident_status",
    "severity" "public"."incident_severity",
    "note" "text",
    "actor_id" "uuid",
    "at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."incident_updates" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."incidents" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "incident_number" "text" DEFAULT ('INC-'::"text" || "lpad"(("nextval"('"public"."incident_number_seq"'::"regclass"))::"text", 6, '0'::"text")) NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "venue_id" "uuid" NOT NULL,
    "reporter_id" "uuid" NOT NULL,
    "type" "text" NOT NULL,
    "reported_severity" "public"."incident_severity" NOT NULL,
    "confirmed_severity" "public"."incident_severity",
    "status" "public"."incident_status" DEFAULT 'submitted'::"public"."incident_status" NOT NULL,
    "description" "text",
    "location_text" "text",
    "latitude" double precision,
    "longitude" double precision,
    "escalation_target" "public"."escalation_target" DEFAULT 'none'::"public"."escalation_target" NOT NULL,
    "escalated_at" timestamp with time zone,
    "escalation_count" integer DEFAULT 0 NOT NULL,
    "acknowledged_by" "uuid",
    "acknowledged_at" timestamp with time zone,
    "confirmed_valid" boolean,
    "resolved_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."incidents" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."memberships" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "venue_id" "uuid",
    "role" "public"."member_role" DEFAULT 'volunteer'::"public"."member_role" NOT NULL,
    "requested_role" "public"."member_role",
    "status" "public"."membership_status" DEFAULT 'requested'::"public"."membership_status" NOT NULL,
    "approved_by" "uuid",
    "approved_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."memberships" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."message_reports" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "message_id" "uuid" NOT NULL,
    "reporter_id" "uuid" NOT NULL,
    "reason" "text",
    "reviewed_by" "uuid",
    "reviewed_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."message_reports" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."messages" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid",
    "conversation_id" "uuid" NOT NULL,
    "sender_id" "uuid",
    "kind" "public"."message_kind" DEFAULT 'text'::"public"."message_kind" NOT NULL,
    "body" "text",
    "audio_path" "text",
    "transcript" "text",
    "metadata" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "external_id" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "deleted_at" timestamp with time zone,
    CONSTRAINT "messages_check" CHECK ((("body" IS NOT NULL) OR ("audio_path" IS NOT NULL)))
);


ALTER TABLE "public"."messages" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."notifications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid",
    "event_id" "uuid",
    "user_id" "uuid" NOT NULL,
    "type" "text" NOT NULL,
    "payload" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "sent_at" timestamp with time zone,
    "read_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."notifications" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."organizations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "name" "text" NOT NULL,
    "description" "text",
    "slug" "text",
    "settings" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."organizations" OWNER TO "postgres";


COMMENT ON TABLE "public"."organizations" IS 'Stores organizations using the RALLY platform';



CREATE TABLE IF NOT EXISTS "public"."point_ledger" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "delta" integer NOT NULL,
    "reason_code" "text" NOT NULL,
    "note" "text",
    "source_id" "uuid",
    "awarded_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "point_ledger_check" CHECK ((("reason_code" <> 'manual_adjustment'::"text") OR (("note" IS NOT NULL) AND ("length"(TRIM(BOTH FROM "note")) > 0))))
);


ALTER TABLE "public"."point_ledger" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."points_balances" WITH ("security_invoker"='true') AS
 SELECT "user_id",
    "event_id",
    "org_id",
    ("sum"("delta"))::integer AS "balance"
   FROM "public"."point_ledger"
  GROUP BY "user_id", "event_id", "org_id";


ALTER VIEW "public"."points_balances" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."points_rules" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "reason_code" "text" NOT NULL,
    "points" integer NOT NULL,
    "description" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."points_rules" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "full_name" "text",
    "email" "text",
    "avatar_url" "text",
    "emergency_contact_name" "text",
    "emergency_contact_phone" "text",
    "age_confirmed_at" timestamp with time zone,
    "settings" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."push_tokens" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "token" "text" NOT NULL,
    "platform" "public"."push_platform" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "last_seen_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."push_tokens" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."replacement_offers" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "request_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "status" "public"."offer_status" DEFAULT 'sent'::"public"."offer_status" NOT NULL,
    "sent_by" "uuid",
    "responded_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."replacement_offers" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."replacement_requests" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "shift_assignment_id" "uuid" NOT NULL,
    "reason" "text",
    "status" "public"."replacement_status" DEFAULT 'open'::"public"."replacement_status" NOT NULL,
    "held_offer_id" "uuid",
    "confirmed_by" "uuid",
    "confirmed_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."replacement_requests" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."shift_assignments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "shift_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "status" "public"."assignment_status" DEFAULT 'assigned'::"public"."assignment_status" NOT NULL,
    "late" boolean DEFAULT false NOT NULL,
    "checked_in_at" timestamp with time zone,
    "checked_out_at" timestamp with time zone,
    "assigned_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."shift_assignments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."shifts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "venue_id" "uuid" NOT NULL,
    "group_id" "uuid",
    "role_name" "text" NOT NULL,
    "description" "text",
    "starts_at" timestamp with time zone NOT NULL,
    "ends_at" timestamp with time zone NOT NULL,
    "capacity" integer DEFAULT 1 NOT NULL,
    "created_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "shifts_capacity_check" CHECK (("capacity" > 0)),
    CONSTRAINT "shifts_check" CHECK (("ends_at" > "starts_at"))
);


ALTER TABLE "public"."shifts" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."task_assignments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "task_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "status" "public"."task_status" DEFAULT 'todo'::"public"."task_status" NOT NULL,
    "completed_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."task_assignments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."tasks" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "venue_id" "uuid",
    "group_id" "uuid",
    "shift_id" "uuid",
    "title" "text" NOT NULL,
    "instructions" "text",
    "priority" "public"."task_priority" DEFAULT 'medium'::"public"."task_priority" NOT NULL,
    "due_at" timestamp with time zone,
    "created_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."tasks" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."task_progress" WITH ("security_invoker"='true') AS
 SELECT "t"."event_id",
    "t"."venue_id",
    "t"."group_id",
    "count"("ta"."id") AS "total_assignments",
    "count"("ta"."id") FILTER (WHERE ("ta"."status" = 'done'::"public"."task_status")) AS "done_assignments",
    "round"(((100.0 * ("count"("ta"."id") FILTER (WHERE ("ta"."status" = 'done'::"public"."task_status")))::numeric) / (NULLIF("count"("ta"."id"), 0))::numeric), 1) AS "pct_complete"
   FROM ("public"."tasks" "t"
     LEFT JOIN "public"."task_assignments" "ta" ON (("ta"."task_id" = "t"."id")))
  GROUP BY "t"."event_id", "t"."venue_id", "t"."group_id";


ALTER VIEW "public"."task_progress" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."user_blocks" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "blocker_id" "uuid" NOT NULL,
    "blocked_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "user_blocks_check" CHECK (("blocker_id" <> "blocked_id"))
);


ALTER TABLE "public"."user_blocks" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."venue_codes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "venue_id" "uuid" NOT NULL,
    "qr_value" "text" DEFAULT "encode"("extensions"."gen_random_bytes"(16), 'hex'::"text") NOT NULL,
    "short_code" "text" NOT NULL,
    "active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "venue_codes_short_code_check" CHECK (("short_code" ~ '^[0-9]{6}$'::"text"))
);


ALTER TABLE "public"."venue_codes" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."venues" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "org_id" "uuid" NOT NULL,
    "event_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "address" "text",
    "latitude" double precision,
    "longitude" double precision,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."venues" OWNER TO "postgres";


ALTER TABLE ONLY "public"."audit_log"
    ADD CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."check_events"
    ADD CONSTRAINT "check_events_assignment_id_type_key" UNIQUE ("assignment_id", "type");



ALTER TABLE ONLY "public"."check_events"
    ADD CONSTRAINT "check_events_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."conversation_members"
    ADD CONSTRAINT "conversation_members_conversation_id_user_id_key" UNIQUE ("conversation_id", "user_id");



ALTER TABLE ONLY "public"."conversation_members"
    ADD CONSTRAINT "conversation_members_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."conversations"
    ADD CONSTRAINT "conversations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."events"
    ADD CONSTRAINT "events_join_code_key" UNIQUE ("join_code");



ALTER TABLE ONLY "public"."events"
    ADD CONSTRAINT "events_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."group_members"
    ADD CONSTRAINT "group_members_group_id_user_id_key" UNIQUE ("group_id", "user_id");



ALTER TABLE ONLY "public"."group_members"
    ADD CONSTRAINT "group_members_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."groups"
    ADD CONSTRAINT "groups_invite_code_key" UNIQUE ("invite_code");



ALTER TABLE ONLY "public"."groups"
    ADD CONSTRAINT "groups_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."incident_media"
    ADD CONSTRAINT "incident_media_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."incident_updates"
    ADD CONSTRAINT "incident_updates_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."incidents"
    ADD CONSTRAINT "incidents_incident_number_key" UNIQUE ("incident_number");



ALTER TABLE ONLY "public"."incidents"
    ADD CONSTRAINT "incidents_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."memberships"
    ADD CONSTRAINT "memberships_event_id_user_id_key" UNIQUE ("event_id", "user_id");



ALTER TABLE ONLY "public"."memberships"
    ADD CONSTRAINT "memberships_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."message_reports"
    ADD CONSTRAINT "message_reports_message_id_reporter_id_key" UNIQUE ("message_id", "reporter_id");



ALTER TABLE ONLY "public"."message_reports"
    ADD CONSTRAINT "message_reports_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."messages"
    ADD CONSTRAINT "messages_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."organizations"
    ADD CONSTRAINT "organizations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."organizations"
    ADD CONSTRAINT "organizations_slug_key" UNIQUE ("slug");



ALTER TABLE ONLY "public"."point_ledger"
    ADD CONSTRAINT "point_ledger_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."points_rules"
    ADD CONSTRAINT "points_rules_org_id_reason_code_key" UNIQUE ("org_id", "reason_code");



ALTER TABLE ONLY "public"."points_rules"
    ADD CONSTRAINT "points_rules_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."push_tokens"
    ADD CONSTRAINT "push_tokens_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."push_tokens"
    ADD CONSTRAINT "push_tokens_token_key" UNIQUE ("token");



ALTER TABLE ONLY "public"."replacement_offers"
    ADD CONSTRAINT "replacement_offers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."replacement_offers"
    ADD CONSTRAINT "replacement_offers_request_id_user_id_key" UNIQUE ("request_id", "user_id");



ALTER TABLE ONLY "public"."replacement_requests"
    ADD CONSTRAINT "replacement_requests_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."shift_assignments"
    ADD CONSTRAINT "shift_assignments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."shift_assignments"
    ADD CONSTRAINT "shift_assignments_shift_id_user_id_key" UNIQUE ("shift_id", "user_id");



ALTER TABLE ONLY "public"."shifts"
    ADD CONSTRAINT "shifts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."task_assignments"
    ADD CONSTRAINT "task_assignments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."task_assignments"
    ADD CONSTRAINT "task_assignments_task_id_user_id_key" UNIQUE ("task_id", "user_id");



ALTER TABLE ONLY "public"."tasks"
    ADD CONSTRAINT "tasks_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."user_blocks"
    ADD CONSTRAINT "user_blocks_blocker_id_blocked_id_key" UNIQUE ("blocker_id", "blocked_id");



ALTER TABLE ONLY "public"."user_blocks"
    ADD CONSTRAINT "user_blocks_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."venue_codes"
    ADD CONSTRAINT "venue_codes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."venue_codes"
    ADD CONSTRAINT "venue_codes_qr_value_key" UNIQUE ("qr_value");



ALTER TABLE ONLY "public"."venue_codes"
    ADD CONSTRAINT "venue_codes_short_code_key" UNIQUE ("short_code");



ALTER TABLE ONLY "public"."venues"
    ADD CONSTRAINT "venues_pkey" PRIMARY KEY ("id");



CREATE INDEX "audit_log_event_id_at_idx" ON "public"."audit_log" USING "btree" ("event_id", "at" DESC);



CREATE INDEX "conversation_members_user_id_idx" ON "public"."conversation_members" USING "btree" ("user_id");



CREATE UNIQUE INDEX "conversations_one_announcements" ON "public"."conversations" USING "btree" ("event_id") WHERE ("kind" = 'announcements'::"public"."conversation_kind");



CREATE UNIQUE INDEX "conversations_one_group_channel" ON "public"."conversations" USING "btree" ("group_id") WHERE ("kind" = 'group_channel'::"public"."conversation_kind");



CREATE UNIQUE INDEX "conversations_one_org_broadcast" ON "public"."conversations" USING "btree" ("org_id") WHERE ("kind" = 'org_broadcast'::"public"."conversation_kind");



CREATE INDEX "events_org_id_idx" ON "public"."events" USING "btree" ("org_id");



CREATE INDEX "group_members_user_id_idx" ON "public"."group_members" USING "btree" ("user_id");



CREATE INDEX "incident_updates_incident_id_at_idx" ON "public"."incident_updates" USING "btree" ("incident_id", "at");



CREATE INDEX "incidents_reporter_id_idx" ON "public"."incidents" USING "btree" ("reporter_id");



CREATE INDEX "incidents_venue_id_status_idx" ON "public"."incidents" USING "btree" ("venue_id", "status");



CREATE INDEX "memberships_user_id_idx" ON "public"."memberships" USING "btree" ("user_id");



CREATE INDEX "messages_conversation_id_created_at_idx" ON "public"."messages" USING "btree" ("conversation_id", "created_at" DESC);



CREATE INDEX "notifications_user_id_created_at_idx" ON "public"."notifications" USING "btree" ("user_id", "created_at" DESC);



CREATE UNIQUE INDEX "point_ledger_no_double_award" ON "public"."point_ledger" USING "btree" ("user_id", "reason_code", "source_id") WHERE (("source_id" IS NOT NULL) AND ("reason_code" <> 'manual_adjustment'::"text"));



CREATE INDEX "point_ledger_user_id_event_id_idx" ON "public"."point_ledger" USING "btree" ("user_id", "event_id");



CREATE INDEX "replacement_offers_user_id_idx" ON "public"."replacement_offers" USING "btree" ("user_id");



CREATE INDEX "shift_assignments_user_id_idx" ON "public"."shift_assignments" USING "btree" ("user_id");



CREATE INDEX "shifts_group_id_idx" ON "public"."shifts" USING "btree" ("group_id");



CREATE INDEX "shifts_venue_id_starts_at_idx" ON "public"."shifts" USING "btree" ("venue_id", "starts_at");



CREATE INDEX "task_assignments_user_id_idx" ON "public"."task_assignments" USING "btree" ("user_id");



CREATE INDEX "tasks_group_id_idx" ON "public"."tasks" USING "btree" ("group_id");



CREATE INDEX "venues_event_id_idx" ON "public"."venues" USING "btree" ("event_id");



CREATE OR REPLACE TRIGGER "events_updated_at" BEFORE UPDATE ON "public"."events" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "groups_updated_at" BEFORE UPDATE ON "public"."groups" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "incidents_after_change" AFTER INSERT OR UPDATE ON "public"."incidents" FOR EACH ROW EXECUTE FUNCTION "private"."incident_after_change"();



CREATE OR REPLACE TRIGGER "incidents_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."incidents" FOR EACH ROW EXECUTE FUNCTION "private"."write_audit_log"();



CREATE OR REPLACE TRIGGER "incidents_escalation" BEFORE INSERT OR UPDATE ON "public"."incidents" FOR EACH ROW EXECUTE FUNCTION "private"."incident_escalation"();



CREATE OR REPLACE TRIGGER "incidents_points" AFTER UPDATE OF "confirmed_valid" ON "public"."incidents" FOR EACH ROW EXECUTE FUNCTION "private"."points_incident"();



CREATE OR REPLACE TRIGGER "incidents_updated_at" BEFORE UPDATE ON "public"."incidents" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "memberships_updated_at" BEFORE UPDATE ON "public"."memberships" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "on_event_created" AFTER INSERT ON "public"."events" FOR EACH ROW EXECUTE FUNCTION "private"."on_event_created"();



CREATE OR REPLACE TRIGGER "on_group_created" AFTER INSERT ON "public"."groups" FOR EACH ROW EXECUTE FUNCTION "private"."on_group_created"();



CREATE OR REPLACE TRIGGER "on_group_member_change" AFTER INSERT OR DELETE ON "public"."group_members" FOR EACH ROW EXECUTE FUNCTION "private"."sync_group_channel_member"();



CREATE OR REPLACE TRIGGER "on_org_created" AFTER INSERT ON "public"."organizations" FOR EACH ROW EXECUTE FUNCTION "private"."on_org_created"();



CREATE OR REPLACE TRIGGER "organizations_updated_at" BEFORE UPDATE ON "public"."organizations" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "point_ledger_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."point_ledger" FOR EACH ROW EXECUTE FUNCTION "private"."write_audit_log"();



CREATE OR REPLACE TRIGGER "profiles_updated_at" BEFORE UPDATE ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "replacement_offers_points" AFTER UPDATE OF "status" ON "public"."replacement_offers" FOR EACH ROW EXECUTE FUNCTION "private"."points_replacement"();



CREATE OR REPLACE TRIGGER "replacement_requests_updated_at" BEFORE UPDATE ON "public"."replacement_requests" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "shift_assignments_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."shift_assignments" FOR EACH ROW EXECUTE FUNCTION "private"."write_audit_log"();



CREATE OR REPLACE TRIGGER "shift_assignments_points" AFTER UPDATE OF "status" ON "public"."shift_assignments" FOR EACH ROW EXECUTE FUNCTION "private"."points_shift"();



CREATE OR REPLACE TRIGGER "shift_assignments_updated_at" BEFORE UPDATE ON "public"."shift_assignments" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "shifts_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."shifts" FOR EACH ROW EXECUTE FUNCTION "private"."write_audit_log"();



CREATE OR REPLACE TRIGGER "shifts_updated_at" BEFORE UPDATE ON "public"."shifts" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "task_assignments_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."task_assignments" FOR EACH ROW EXECUTE FUNCTION "private"."write_audit_log"();



CREATE OR REPLACE TRIGGER "task_assignments_completed_at" BEFORE UPDATE OF "status" ON "public"."task_assignments" FOR EACH ROW EXECUTE FUNCTION "private"."task_completed_at"();



CREATE OR REPLACE TRIGGER "task_assignments_points" AFTER UPDATE OF "status" ON "public"."task_assignments" FOR EACH ROW EXECUTE FUNCTION "private"."points_task"();



CREATE OR REPLACE TRIGGER "task_assignments_updated_at" BEFORE UPDATE ON "public"."task_assignments" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "tasks_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."tasks" FOR EACH ROW EXECUTE FUNCTION "private"."write_audit_log"();



CREATE OR REPLACE TRIGGER "tasks_updated_at" BEFORE UPDATE ON "public"."tasks" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "venues_updated_at" BEFORE UPDATE ON "public"."venues" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



ALTER TABLE ONLY "public"."audit_log"
    ADD CONSTRAINT "audit_log_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."audit_log"
    ADD CONSTRAINT "audit_log_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."audit_log"
    ADD CONSTRAINT "audit_log_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."check_events"
    ADD CONSTRAINT "check_events_assignment_id_fkey" FOREIGN KEY ("assignment_id") REFERENCES "public"."shift_assignments"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."check_events"
    ADD CONSTRAINT "check_events_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."check_events"
    ADD CONSTRAINT "check_events_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."check_events"
    ADD CONSTRAINT "check_events_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."check_events"
    ADD CONSTRAINT "check_events_venue_code_id_fkey" FOREIGN KEY ("venue_code_id") REFERENCES "public"."venue_codes"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."conversation_members"
    ADD CONSTRAINT "conversation_members_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."conversation_members"
    ADD CONSTRAINT "conversation_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."conversations"
    ADD CONSTRAINT "conversations_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."conversations"
    ADD CONSTRAINT "conversations_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."conversations"
    ADD CONSTRAINT "conversations_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."conversations"
    ADD CONSTRAINT "conversations_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."events"
    ADD CONSTRAINT "events_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."group_members"
    ADD CONSTRAINT "group_members_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."group_members"
    ADD CONSTRAINT "group_members_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."group_members"
    ADD CONSTRAINT "group_members_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."group_members"
    ADD CONSTRAINT "group_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."groups"
    ADD CONSTRAINT "groups_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."groups"
    ADD CONSTRAINT "groups_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."groups"
    ADD CONSTRAINT "groups_lead_user_id_fkey" FOREIGN KEY ("lead_user_id") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."groups"
    ADD CONSTRAINT "groups_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."groups"
    ADD CONSTRAINT "groups_venue_id_fkey" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."incident_media"
    ADD CONSTRAINT "incident_media_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."incident_media"
    ADD CONSTRAINT "incident_media_incident_id_fkey" FOREIGN KEY ("incident_id") REFERENCES "public"."incidents"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."incident_media"
    ADD CONSTRAINT "incident_media_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."incident_media"
    ADD CONSTRAINT "incident_media_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."incident_updates"
    ADD CONSTRAINT "incident_updates_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."incident_updates"
    ADD CONSTRAINT "incident_updates_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."incident_updates"
    ADD CONSTRAINT "incident_updates_incident_id_fkey" FOREIGN KEY ("incident_id") REFERENCES "public"."incidents"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."incident_updates"
    ADD CONSTRAINT "incident_updates_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."incidents"
    ADD CONSTRAINT "incidents_acknowledged_by_fkey" FOREIGN KEY ("acknowledged_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."incidents"
    ADD CONSTRAINT "incidents_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."incidents"
    ADD CONSTRAINT "incidents_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."incidents"
    ADD CONSTRAINT "incidents_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."incidents"
    ADD CONSTRAINT "incidents_venue_id_fkey" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."memberships"
    ADD CONSTRAINT "memberships_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."memberships"
    ADD CONSTRAINT "memberships_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."memberships"
    ADD CONSTRAINT "memberships_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."memberships"
    ADD CONSTRAINT "memberships_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."memberships"
    ADD CONSTRAINT "memberships_venue_id_fkey" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."message_reports"
    ADD CONSTRAINT "message_reports_message_id_fkey" FOREIGN KEY ("message_id") REFERENCES "public"."messages"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."message_reports"
    ADD CONSTRAINT "message_reports_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."message_reports"
    ADD CONSTRAINT "message_reports_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."messages"
    ADD CONSTRAINT "messages_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."messages"
    ADD CONSTRAINT "messages_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."messages"
    ADD CONSTRAINT "messages_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."messages"
    ADD CONSTRAINT "messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."point_ledger"
    ADD CONSTRAINT "point_ledger_awarded_by_fkey" FOREIGN KEY ("awarded_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."point_ledger"
    ADD CONSTRAINT "point_ledger_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."point_ledger"
    ADD CONSTRAINT "point_ledger_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."point_ledger"
    ADD CONSTRAINT "point_ledger_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."points_rules"
    ADD CONSTRAINT "points_rules_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."push_tokens"
    ADD CONSTRAINT "push_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."replacement_offers"
    ADD CONSTRAINT "replacement_offers_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."replacement_offers"
    ADD CONSTRAINT "replacement_offers_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."replacement_offers"
    ADD CONSTRAINT "replacement_offers_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "public"."replacement_requests"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."replacement_offers"
    ADD CONSTRAINT "replacement_offers_sent_by_fkey" FOREIGN KEY ("sent_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."replacement_offers"
    ADD CONSTRAINT "replacement_offers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."replacement_requests"
    ADD CONSTRAINT "replacement_requests_confirmed_by_fkey" FOREIGN KEY ("confirmed_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."replacement_requests"
    ADD CONSTRAINT "replacement_requests_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."replacement_requests"
    ADD CONSTRAINT "replacement_requests_held_offer_fk" FOREIGN KEY ("held_offer_id") REFERENCES "public"."replacement_offers"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."replacement_requests"
    ADD CONSTRAINT "replacement_requests_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."replacement_requests"
    ADD CONSTRAINT "replacement_requests_shift_assignment_id_fkey" FOREIGN KEY ("shift_assignment_id") REFERENCES "public"."shift_assignments"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."shift_assignments"
    ADD CONSTRAINT "shift_assignments_assigned_by_fkey" FOREIGN KEY ("assigned_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."shift_assignments"
    ADD CONSTRAINT "shift_assignments_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."shift_assignments"
    ADD CONSTRAINT "shift_assignments_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."shift_assignments"
    ADD CONSTRAINT "shift_assignments_shift_id_fkey" FOREIGN KEY ("shift_id") REFERENCES "public"."shifts"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."shift_assignments"
    ADD CONSTRAINT "shift_assignments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."shifts"
    ADD CONSTRAINT "shifts_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."shifts"
    ADD CONSTRAINT "shifts_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."shifts"
    ADD CONSTRAINT "shifts_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."shifts"
    ADD CONSTRAINT "shifts_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."shifts"
    ADD CONSTRAINT "shifts_venue_id_fkey" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."task_assignments"
    ADD CONSTRAINT "task_assignments_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."task_assignments"
    ADD CONSTRAINT "task_assignments_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."task_assignments"
    ADD CONSTRAINT "task_assignments_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."task_assignments"
    ADD CONSTRAINT "task_assignments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."tasks"
    ADD CONSTRAINT "tasks_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."tasks"
    ADD CONSTRAINT "tasks_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."tasks"
    ADD CONSTRAINT "tasks_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."tasks"
    ADD CONSTRAINT "tasks_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."tasks"
    ADD CONSTRAINT "tasks_shift_id_fkey" FOREIGN KEY ("shift_id") REFERENCES "public"."shifts"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."tasks"
    ADD CONSTRAINT "tasks_venue_id_fkey" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_blocks"
    ADD CONSTRAINT "user_blocks_blocked_id_fkey" FOREIGN KEY ("blocked_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_blocks"
    ADD CONSTRAINT "user_blocks_blocker_id_fkey" FOREIGN KEY ("blocker_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."venue_codes"
    ADD CONSTRAINT "venue_codes_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."venue_codes"
    ADD CONSTRAINT "venue_codes_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."venue_codes"
    ADD CONSTRAINT "venue_codes_venue_id_fkey" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."venues"
    ADD CONSTRAINT "venues_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."venues"
    ADD CONSTRAINT "venues_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



CREATE POLICY "add direct message members" ON "public"."conversation_members" FOR INSERT TO "authenticated" WITH CHECK (("private"."is_direct_creator"("conversation_id") AND (("user_id" = "auth"."uid"()) OR "private"."shares_event_with"("user_id")) AND (NOT (EXISTS ( SELECT 1
   FROM "public"."user_blocks" "b"
  WHERE (("b"."blocker_id" = "conversation_members"."user_id") AND ("b"."blocked_id" = "auth"."uid"())))))));



ALTER TABLE "public"."audit_log" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "block someone" ON "public"."user_blocks" FOR INSERT TO "authenticated" WITH CHECK (("blocker_id" = "auth"."uid"()));



ALTER TABLE "public"."check_events" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."conversation_members" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."conversations" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "edit own messages" ON "public"."messages" FOR UPDATE TO "authenticated" USING (("sender_id" = "auth"."uid"())) WITH CHECK (("sender_id" = "auth"."uid"()));



ALTER TABLE "public"."events" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."group_members" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."groups" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."incident_media" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."incident_updates" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."incidents" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "insert own profile" ON "public"."profiles" FOR INSERT TO "authenticated" WITH CHECK (("id" = "auth"."uid"()));



CREATE POLICY "leave direct conversation" ON "public"."conversation_members" FOR DELETE TO "authenticated" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "manage own push tokens" ON "public"."push_tokens" TO "authenticated" USING (("user_id" = "auth"."uid"())) WITH CHECK (("user_id" = "auth"."uid"()));



CREATE POLICY "managers add manual adjustments" ON "public"."point_ledger" FOR INSERT TO "authenticated" WITH CHECK (("private"."is_event_manager"("event_id") AND ("awarded_by" = "auth"."uid"()) AND ("reason_code" = 'manual_adjustment'::"text")));



CREATE POLICY "managers add updates" ON "public"."incident_updates" FOR INSERT TO "authenticated" WITH CHECK (("private"."is_event_manager"("event_id") AND ("actor_id" = "auth"."uid"())));



CREATE POLICY "managers manage memberships" ON "public"."memberships" FOR UPDATE TO "authenticated" USING ("private"."is_event_manager"("event_id")) WITH CHECK ("private"."is_event_manager"("event_id"));



CREATE POLICY "managers manage venue codes" ON "public"."venue_codes" TO "authenticated" USING ("private"."is_event_manager"("event_id")) WITH CHECK ("private"."is_event_manager"("event_id"));



CREATE POLICY "managers or group lead write shifts" ON "public"."shifts" TO "authenticated" USING (("private"."is_event_manager"("event_id") OR (("group_id" IS NOT NULL) AND "private"."is_group_lead"("group_id")))) WITH CHECK (("private"."is_event_manager"("event_id") OR (("group_id" IS NOT NULL) AND "private"."is_group_lead"("group_id"))));



CREATE POLICY "managers or group lead write tasks" ON "public"."tasks" TO "authenticated" USING (("private"."is_event_manager"("event_id") OR (("group_id" IS NOT NULL) AND "private"."is_group_lead"("group_id")))) WITH CHECK (("private"."is_event_manager"("event_id") OR (("group_id" IS NOT NULL) AND "private"."is_group_lead"("group_id"))));



CREATE POLICY "managers or lead send offers" ON "public"."replacement_offers" FOR INSERT TO "authenticated" WITH CHECK (("private"."can_manage_request"("request_id") AND ("sent_by" = "auth"."uid"())));



CREATE POLICY "managers or lead update requests" ON "public"."replacement_requests" FOR UPDATE TO "authenticated" USING ("private"."can_manage_request"("id")) WITH CHECK ("private"."can_manage_request"("id"));



CREATE POLICY "managers or lead write shift assignments" ON "public"."shift_assignments" TO "authenticated" USING (("private"."is_event_manager"("event_id") OR "private"."leads_shift"("shift_id"))) WITH CHECK (("private"."is_event_manager"("event_id") OR "private"."leads_shift"("shift_id")));



CREATE POLICY "managers or lead write task assignments" ON "public"."task_assignments" TO "authenticated" USING (("private"."is_event_manager"("event_id") OR "private"."leads_task"("task_id"))) WITH CHECK (("private"."is_event_manager"("event_id") OR "private"."leads_task"("task_id")));



CREATE POLICY "managers or leads write group members" ON "public"."group_members" TO "authenticated" USING (("private"."is_event_manager"("event_id") OR "private"."is_group_lead"("group_id"))) WITH CHECK (("private"."is_event_manager"("event_id") OR "private"."is_group_lead"("group_id")));



CREATE POLICY "managers read audit log" ON "public"."audit_log" FOR SELECT TO "authenticated" USING ((("event_id" IS NOT NULL) AND "private"."is_event_manager"("event_id")));



CREATE POLICY "managers remove memberships" ON "public"."memberships" FOR DELETE TO "authenticated" USING ("private"."is_event_manager"("event_id"));



CREATE POLICY "managers review reports" ON "public"."message_reports" FOR UPDATE TO "authenticated" USING ("private"."manages_message"("message_id")) WITH CHECK ("private"."manages_message"("message_id"));



CREATE POLICY "managers triage incidents" ON "public"."incidents" FOR UPDATE TO "authenticated" USING ("private"."is_event_manager"("event_id")) WITH CHECK ("private"."is_event_manager"("event_id"));



CREATE POLICY "managers update event" ON "public"."events" FOR UPDATE TO "authenticated" USING ("private"."is_event_manager"("id")) WITH CHECK ("private"."is_event_manager"("id"));



CREATE POLICY "managers write groups" ON "public"."groups" TO "authenticated" USING ("private"."is_event_manager"("event_id")) WITH CHECK ("private"."is_event_manager"("event_id"));



CREATE POLICY "managers write venues" ON "public"."venues" TO "authenticated" USING ("private"."is_event_manager"("event_id")) WITH CHECK ("private"."is_event_manager"("event_id"));



CREATE POLICY "mark own notifications read" ON "public"."notifications" FOR UPDATE TO "authenticated" USING (("user_id" = "auth"."uid"())) WITH CHECK (("user_id" = "auth"."uid"()));



CREATE POLICY "members read event" ON "public"."events" FOR SELECT TO "authenticated" USING ("private"."is_event_member"("id"));



CREATE POLICY "members read group members" ON "public"."group_members" FOR SELECT TO "authenticated" USING ("private"."is_event_member"("event_id"));



CREATE POLICY "members read groups" ON "public"."groups" FOR SELECT TO "authenticated" USING ("private"."is_event_member"("event_id"));



CREATE POLICY "members read org" ON "public"."organizations" FOR SELECT TO "authenticated" USING ("private"."is_org_member"("id"));



CREATE POLICY "members read point rules" ON "public"."points_rules" FOR SELECT TO "authenticated" USING ("private"."is_org_member"("org_id"));



CREATE POLICY "members read shifts" ON "public"."shifts" FOR SELECT TO "authenticated" USING ("private"."is_event_member"("event_id"));



CREATE POLICY "members read tasks" ON "public"."tasks" FOR SELECT TO "authenticated" USING ("private"."is_event_member"("event_id"));



CREATE POLICY "members read venues" ON "public"."venues" FOR SELECT TO "authenticated" USING ("private"."is_event_member"("event_id"));



CREATE POLICY "members report incidents" ON "public"."incidents" FOR INSERT TO "authenticated" WITH CHECK ((("reporter_id" = "auth"."uid"()) AND "private"."is_event_member"("event_id") AND ("status" = 'submitted'::"public"."incident_status")));



ALTER TABLE "public"."memberships" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."message_reports" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."messages" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."notifications" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."organizations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."point_ledger" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."points_rules" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."push_tokens" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "read conversation members" ON "public"."conversation_members" FOR SELECT TO "authenticated" USING ("private"."can_read_conversation"("conversation_id"));



CREATE POLICY "read messages" ON "public"."messages" FOR SELECT TO "authenticated" USING (("private"."can_read_conversation"("conversation_id") AND (NOT (EXISTS ( SELECT 1
   FROM "public"."user_blocks" "b"
  WHERE (("b"."blocker_id" = "auth"."uid"()) AND ("b"."blocked_id" = "messages"."sender_id")))))));



CREATE POLICY "read my conversations" ON "public"."conversations" FOR SELECT TO "authenticated" USING (("private"."can_read_conversation"("id") OR (("event_id" IS NOT NULL) AND "private"."is_event_manager"("event_id"))));



CREATE POLICY "read own blocks" ON "public"."user_blocks" FOR SELECT TO "authenticated" USING (("blocker_id" = "auth"."uid"()));



CREATE POLICY "read own notifications" ON "public"."notifications" FOR SELECT TO "authenticated" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "read own or event memberships" ON "public"."memberships" FOR SELECT TO "authenticated" USING ((("user_id" = "auth"."uid"()) OR "private"."is_event_member"("event_id")));



CREATE POLICY "read own or managed check events" ON "public"."check_events" FOR SELECT TO "authenticated" USING (("private"."owns_assignment"("assignment_id") OR "private"."is_event_manager"("event_id")));



CREATE POLICY "read own or managed offers" ON "public"."replacement_offers" FOR SELECT TO "authenticated" USING ((("user_id" = "auth"."uid"()) OR "private"."can_manage_request"("request_id")));



CREATE POLICY "read own or managed points" ON "public"."point_ledger" FOR SELECT TO "authenticated" USING ((("user_id" = "auth"."uid"()) OR "private"."is_event_manager"("event_id")));



CREATE POLICY "read own or managed reports" ON "public"."message_reports" FOR SELECT TO "authenticated" USING ((("reporter_id" = "auth"."uid"()) OR "private"."manages_message"("message_id")));



CREATE POLICY "read own or managed shift assignments" ON "public"."shift_assignments" FOR SELECT TO "authenticated" USING ((("user_id" = "auth"."uid"()) OR "private"."is_event_manager"("event_id") OR "private"."leads_shift"("shift_id")));



CREATE POLICY "read own or managed task assignments" ON "public"."task_assignments" FOR SELECT TO "authenticated" USING ((("user_id" = "auth"."uid"()) OR "private"."is_event_manager"("event_id") OR "private"."leads_task"("task_id")));



CREATE POLICY "read own or same-event profiles" ON "public"."profiles" FOR SELECT TO "authenticated" USING ((("id" = "auth"."uid"()) OR "private"."shares_event_with"("id")));



CREATE POLICY "read related replacement requests" ON "public"."replacement_requests" FOR SELECT TO "authenticated" USING (("private"."owns_assignment"("shift_assignment_id") OR "private"."has_offer_for"("id") OR "private"."can_manage_request"("id")));



ALTER TABLE "public"."replacement_offers" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."replacement_requests" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "report messages" ON "public"."message_reports" FOR INSERT TO "authenticated" WITH CHECK (("reporter_id" = "auth"."uid"()));



CREATE POLICY "reporter or managers read incidents" ON "public"."incidents" FOR SELECT TO "authenticated" USING ((("reporter_id" = "auth"."uid"()) OR "private"."is_event_manager"("event_id")));



CREATE POLICY "reporter or managers read media" ON "public"."incident_media" FOR SELECT TO "authenticated" USING (("private"."is_event_manager"("event_id") OR "private"."is_incident_reporter"("incident_id")));



CREATE POLICY "reporter or managers read updates" ON "public"."incident_updates" FOR SELECT TO "authenticated" USING (("private"."is_event_manager"("event_id") OR "private"."is_incident_reporter"("incident_id")));



CREATE POLICY "reporter uploads media" ON "public"."incident_media" FOR INSERT TO "authenticated" WITH CHECK ((("uploaded_by" = "auth"."uid"()) AND "private"."is_incident_reporter"("incident_id")));



CREATE POLICY "request membership as volunteer" ON "public"."memberships" FOR INSERT TO "authenticated" WITH CHECK ((("user_id" = "auth"."uid"()) AND ("status" = 'requested'::"public"."membership_status") AND ("role" = 'volunteer'::"public"."member_role")));



CREATE POLICY "respond to own offer" ON "public"."replacement_offers" FOR UPDATE TO "authenticated" USING ((("user_id" = "auth"."uid"()) OR "private"."can_manage_request"("request_id"))) WITH CHECK ((("user_id" = "auth"."uid"()) OR "private"."can_manage_request"("request_id")));



CREATE POLICY "send messages" ON "public"."messages" FOR INSERT TO "authenticated" WITH CHECK ((("sender_id" = "auth"."uid"()) AND ("kind" <> 'system'::"public"."message_kind") AND "private"."can_post_conversation"("conversation_id")));



ALTER TABLE "public"."shift_assignments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."shifts" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "start direct conversation" ON "public"."conversations" FOR INSERT TO "authenticated" WITH CHECK ((("kind" = 'direct'::"public"."conversation_kind") AND ("created_by" = "auth"."uid"()) AND "private"."is_event_member"("event_id")));



ALTER TABLE "public"."task_assignments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."tasks" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "unblock" ON "public"."user_blocks" FOR DELETE TO "authenticated" USING (("blocker_id" = "auth"."uid"()));



CREATE POLICY "update own conversation settings" ON "public"."conversation_members" FOR UPDATE TO "authenticated" USING (("user_id" = "auth"."uid"())) WITH CHECK (("user_id" = "auth"."uid"()));



CREATE POLICY "update own profile" ON "public"."profiles" FOR UPDATE TO "authenticated" USING (("id" = "auth"."uid"())) WITH CHECK (("id" = "auth"."uid"()));



CREATE POLICY "update own task assignment" ON "public"."task_assignments" FOR UPDATE TO "authenticated" USING (("user_id" = "auth"."uid"())) WITH CHECK (("user_id" = "auth"."uid"()));



ALTER TABLE "public"."user_blocks" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."venue_codes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."venues" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "volunteer drops own shift" ON "public"."replacement_requests" FOR INSERT TO "authenticated" WITH CHECK (("private"."owns_assignment"("shift_assignment_id") AND ("status" = 'open'::"public"."replacement_status")));



GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";



GRANT ALL ON FUNCTION "public"."rls_auto_enable"() TO "anon";
GRANT ALL ON FUNCTION "public"."rls_auto_enable"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."rls_auto_enable"() TO "service_role";



GRANT ALL ON FUNCTION "public"."set_updated_at"() TO "anon";
GRANT ALL ON FUNCTION "public"."set_updated_at"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_updated_at"() TO "service_role";



GRANT ALL ON TABLE "public"."audit_log" TO "anon";
GRANT ALL ON TABLE "public"."audit_log" TO "authenticated";
GRANT ALL ON TABLE "public"."audit_log" TO "service_role";



GRANT ALL ON SEQUENCE "public"."audit_log_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."audit_log_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."audit_log_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."check_events" TO "anon";
GRANT ALL ON TABLE "public"."check_events" TO "authenticated";
GRANT ALL ON TABLE "public"."check_events" TO "service_role";



GRANT ALL ON TABLE "public"."conversation_members" TO "anon";
GRANT ALL ON TABLE "public"."conversation_members" TO "authenticated";
GRANT ALL ON TABLE "public"."conversation_members" TO "service_role";



GRANT ALL ON TABLE "public"."conversations" TO "anon";
GRANT ALL ON TABLE "public"."conversations" TO "authenticated";
GRANT ALL ON TABLE "public"."conversations" TO "service_role";



GRANT ALL ON TABLE "public"."events" TO "anon";
GRANT ALL ON TABLE "public"."events" TO "authenticated";
GRANT ALL ON TABLE "public"."events" TO "service_role";



GRANT ALL ON TABLE "public"."group_members" TO "anon";
GRANT ALL ON TABLE "public"."group_members" TO "authenticated";
GRANT ALL ON TABLE "public"."group_members" TO "service_role";



GRANT ALL ON TABLE "public"."groups" TO "anon";
GRANT ALL ON TABLE "public"."groups" TO "authenticated";
GRANT ALL ON TABLE "public"."groups" TO "service_role";



GRANT ALL ON TABLE "public"."incident_media" TO "anon";
GRANT ALL ON TABLE "public"."incident_media" TO "authenticated";
GRANT ALL ON TABLE "public"."incident_media" TO "service_role";



GRANT ALL ON SEQUENCE "public"."incident_number_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."incident_number_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."incident_number_seq" TO "service_role";



GRANT ALL ON TABLE "public"."incident_updates" TO "anon";
GRANT ALL ON TABLE "public"."incident_updates" TO "authenticated";
GRANT ALL ON TABLE "public"."incident_updates" TO "service_role";



GRANT ALL ON TABLE "public"."incidents" TO "anon";
GRANT ALL ON TABLE "public"."incidents" TO "authenticated";
GRANT ALL ON TABLE "public"."incidents" TO "service_role";



GRANT ALL ON TABLE "public"."memberships" TO "anon";
GRANT ALL ON TABLE "public"."memberships" TO "authenticated";
GRANT ALL ON TABLE "public"."memberships" TO "service_role";



GRANT ALL ON TABLE "public"."message_reports" TO "anon";
GRANT ALL ON TABLE "public"."message_reports" TO "authenticated";
GRANT ALL ON TABLE "public"."message_reports" TO "service_role";



GRANT ALL ON TABLE "public"."messages" TO "anon";
GRANT ALL ON TABLE "public"."messages" TO "authenticated";
GRANT ALL ON TABLE "public"."messages" TO "service_role";



GRANT ALL ON TABLE "public"."notifications" TO "anon";
GRANT ALL ON TABLE "public"."notifications" TO "authenticated";
GRANT ALL ON TABLE "public"."notifications" TO "service_role";



GRANT ALL ON TABLE "public"."organizations" TO "anon";
GRANT ALL ON TABLE "public"."organizations" TO "authenticated";
GRANT ALL ON TABLE "public"."organizations" TO "service_role";



GRANT ALL ON TABLE "public"."point_ledger" TO "anon";
GRANT ALL ON TABLE "public"."point_ledger" TO "authenticated";
GRANT ALL ON TABLE "public"."point_ledger" TO "service_role";



GRANT ALL ON TABLE "public"."points_balances" TO "anon";
GRANT ALL ON TABLE "public"."points_balances" TO "authenticated";
GRANT ALL ON TABLE "public"."points_balances" TO "service_role";



GRANT ALL ON TABLE "public"."points_rules" TO "anon";
GRANT ALL ON TABLE "public"."points_rules" TO "authenticated";
GRANT ALL ON TABLE "public"."points_rules" TO "service_role";



GRANT ALL ON TABLE "public"."profiles" TO "anon";
GRANT ALL ON TABLE "public"."profiles" TO "authenticated";
GRANT ALL ON TABLE "public"."profiles" TO "service_role";



GRANT ALL ON TABLE "public"."push_tokens" TO "anon";
GRANT ALL ON TABLE "public"."push_tokens" TO "authenticated";
GRANT ALL ON TABLE "public"."push_tokens" TO "service_role";



GRANT ALL ON TABLE "public"."replacement_offers" TO "anon";
GRANT ALL ON TABLE "public"."replacement_offers" TO "authenticated";
GRANT ALL ON TABLE "public"."replacement_offers" TO "service_role";



GRANT ALL ON TABLE "public"."replacement_requests" TO "anon";
GRANT ALL ON TABLE "public"."replacement_requests" TO "authenticated";
GRANT ALL ON TABLE "public"."replacement_requests" TO "service_role";



GRANT ALL ON TABLE "public"."shift_assignments" TO "anon";
GRANT ALL ON TABLE "public"."shift_assignments" TO "authenticated";
GRANT ALL ON TABLE "public"."shift_assignments" TO "service_role";



GRANT ALL ON TABLE "public"."shifts" TO "anon";
GRANT ALL ON TABLE "public"."shifts" TO "authenticated";
GRANT ALL ON TABLE "public"."shifts" TO "service_role";



GRANT ALL ON TABLE "public"."task_assignments" TO "anon";
GRANT ALL ON TABLE "public"."task_assignments" TO "authenticated";
GRANT ALL ON TABLE "public"."task_assignments" TO "service_role";



GRANT ALL ON TABLE "public"."tasks" TO "anon";
GRANT ALL ON TABLE "public"."tasks" TO "authenticated";
GRANT ALL ON TABLE "public"."tasks" TO "service_role";



GRANT ALL ON TABLE "public"."task_progress" TO "anon";
GRANT ALL ON TABLE "public"."task_progress" TO "authenticated";
GRANT ALL ON TABLE "public"."task_progress" TO "service_role";



GRANT ALL ON TABLE "public"."user_blocks" TO "anon";
GRANT ALL ON TABLE "public"."user_blocks" TO "authenticated";
GRANT ALL ON TABLE "public"."user_blocks" TO "service_role";



GRANT ALL ON TABLE "public"."venue_codes" TO "anon";
GRANT ALL ON TABLE "public"."venue_codes" TO "authenticated";
GRANT ALL ON TABLE "public"."venue_codes" TO "service_role";



GRANT ALL ON TABLE "public"."venues" TO "anon";
GRANT ALL ON TABLE "public"."venues" TO "authenticated";
GRANT ALL ON TABLE "public"."venues" TO "service_role";



ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";







