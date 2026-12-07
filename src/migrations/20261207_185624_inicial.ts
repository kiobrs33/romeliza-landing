import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_rutas_horarios_dias" AS ENUM('diario', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom');
  CREATE TYPE "public"."enum_rutas_horarios_servicio" AS ENUM('economico', 'semicama', 'cama160', 'cama180');
  CREATE TYPE "public"."enum_oficinas_servicios" AS ENUM('pasajes', 'encomiendas', 'carga');
  CREATE TYPE "public"."enum_oficinas_tipo" AS ENUM('agencia', 'terminal', 'principal', 'almacen');
  CREATE TYPE "public"."enum_faqs_categoria" AS ENUM('general', 'compra', 'equipaje', 'documentos', 'mascotas', 'encomiendas');
  CREATE TYPE "public"."enum_reclamaciones_estado" AS ENUM('pendiente', 'revision', 'respondido', 'cerrado');
  CREATE TYPE "public"."enum_reclamaciones_tipo_documento" AS ENUM('DNI', 'CE', 'PAS', 'RUC');
  CREATE TYPE "public"."enum_reclamaciones_tipo_bien" AS ENUM('servicio', 'producto');
  CREATE TYPE "public"."enum_reclamaciones_tipo" AS ENUM('reclamo', 'queja');
  CREATE TYPE "public"."enum_home_beneficios_icono" AS ENUM('shield', 'clock', 'seat', 'bus', 'box', 'pin', 'star', 'users');
  CREATE TABLE "rutas_horarios_dias" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_rutas_horarios_dias",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "rutas_horarios" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hora" varchar NOT NULL,
  	"servicio" "enum_rutas_horarios_servicio",
  	"terminal" varchar
  );
  
  CREATE TABLE "rutas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"origen" varchar NOT NULL,
  	"destino" varchar NOT NULL,
  	"slug" varchar,
  	"activa" boolean DEFAULT true,
  	"destacada" boolean DEFAULT false,
  	"orden" numeric DEFAULT 0,
  	"imagen_id" integer,
  	"precio_desde" numeric,
  	"duracion" varchar,
  	"descripcion" varchar,
  	"mensaje_whats_app" varchar,
  	"whatsapp" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "oficinas_servicios" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_oficinas_servicios",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "oficinas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"tipo" "enum_oficinas_tipo" DEFAULT 'agencia' NOT NULL,
  	"departamento_id" integer NOT NULL,
  	"ciudad" varchar NOT NULL,
  	"direccion" varchar NOT NULL,
  	"telefono" varchar,
  	"whatsapp" varchar,
  	"horario" varchar,
  	"maps_url" varchar,
  	"orden" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "departamentos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"codigo" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "faqs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"pregunta" varchar NOT NULL,
  	"respuesta" varchar NOT NULL,
  	"categoria" "enum_faqs_categoria" DEFAULT 'general',
  	"orden" numeric DEFAULT 0,
  	"en_inicio" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "reclamaciones" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"numero" varchar,
  	"fecha_limite" timestamp(3) with time zone,
  	"estado" "enum_reclamaciones_estado" DEFAULT 'pendiente',
  	"nombre_completo" varchar NOT NULL,
  	"tipo_documento" "enum_reclamaciones_tipo_documento" NOT NULL,
  	"numero_documento" varchar NOT NULL,
  	"domicilio" varchar NOT NULL,
  	"telefono" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"menor_de_edad" boolean,
  	"apoderado" varchar,
  	"tipo_bien" "enum_reclamaciones_tipo_bien" NOT NULL,
  	"monto_reclamado" numeric,
  	"descripcion_bien" varchar NOT NULL,
  	"tipo" "enum_reclamaciones_tipo" NOT NULL,
  	"detalle" varchar NOT NULL,
  	"pedido" varchar NOT NULL,
  	"respuesta" varchar,
  	"fecha_respuesta" timestamp(3) with time zone,
  	"ip" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumb_url" varchar,
  	"sizes_thumb_width" numeric,
  	"sizes_thumb_height" numeric,
  	"sizes_thumb_mime_type" varchar,
  	"sizes_thumb_filesize" numeric,
  	"sizes_thumb_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_hero_url" varchar,
  	"sizes_hero_width" numeric,
  	"sizes_hero_height" numeric,
  	"sizes_hero_mime_type" varchar,
  	"sizes_hero_filesize" numeric,
  	"sizes_hero_filename" varchar
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"rutas_id" integer,
  	"oficinas_id" integer,
  	"departamentos_id" integer,
  	"faqs_id" integer,
  	"reclamaciones_id" integer,
  	"media_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "configuracion" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre_comercial" varchar DEFAULT 'Romeliza' NOT NULL,
  	"razon_social" varchar DEFAULT 'Transportes Romeliza S.A.C.' NOT NULL,
  	"ruc" varchar DEFAULT '20273841700' NOT NULL,
  	"eslogan" varchar,
  	"direccion_fiscal" varchar,
  	"logo_id" integer,
  	"color_primario" varchar DEFAULT '#FFC629',
  	"color_secundario" varchar DEFAULT '#0B2559',
  	"whatsapp" varchar NOT NULL,
  	"telefono" varchar,
  	"email" varchar,
  	"email_reclamos" varchar,
  	"horario_atencion" varchar,
  	"tiempo_respuesta" varchar DEFAULT 'Respondemos en unos 10 minutos',
  	"redes_facebook" varchar DEFAULT 'https://www.facebook.com/RomelizaSAC/',
  	"redes_instagram" varchar,
  	"redes_tiktok" varchar,
  	"redes_youtube" varchar,
  	"terminos" jsonb,
  	"privacidad" jsonb,
  	"seo_titulo" varchar,
  	"seo_descripcion" varchar,
  	"seo_imagen_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "home_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"subtitulo" varchar,
  	"imagen_id" integer,
  	"cta_texto" varchar,
  	"cta_url" varchar
  );
  
  CREATE TABLE "home_cifras" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"valor" varchar NOT NULL,
  	"etiqueta" varchar NOT NULL
  );
  
  CREATE TABLE "home_beneficios" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icono" "enum_home_beneficios_icono" DEFAULT 'star',
  	"titulo" varchar NOT NULL,
  	"descripcion" varchar
  );
  
  CREATE TABLE "home" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"beneficios_titulo" varchar DEFAULT '¿Por qué viajar con Romeliza?',
  	"beneficios_imagen_id" integer,
  	"rutas_titulo" varchar DEFAULT 'Nuestros destinos',
  	"rutas_subtitulo" varchar,
  	"mapa_titulo" varchar DEFAULT 'Estamos presentes en todo el sur del Perú',
  	"mapa_subtitulo" varchar,
  	"encomiendas_titulo" varchar DEFAULT 'Envía tus encomiendas y carga',
  	"encomiendas_texto" varchar,
  	"faq_titulo" varchar DEFAULT 'Preguntas frecuentes',
  	"cta_final_titulo" varchar DEFAULT '¿Listo para viajar?',
  	"cta_final_texto" varchar,
  	"cta_final_imagen_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "encomiendas_servicios_caracteristicas" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"texto" varchar NOT NULL
  );
  
  CREATE TABLE "encomiendas_servicios" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"descripcion" varchar
  );
  
  CREATE TABLE "encomiendas_requisitos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"texto" varchar NOT NULL
  );
  
  CREATE TABLE "encomiendas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar DEFAULT 'Encomiendas y carga',
  	"introduccion" varchar,
  	"imagen_id" integer,
  	"whatsapp_cotizacion" varchar,
  	"url_rastreo" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "nosotros_valores" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"descripcion" varchar
  );
  
  CREATE TABLE "nosotros_flota" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"descripcion" varchar,
  	"imagen_id" integer
  );
  
  CREATE TABLE "nosotros" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar DEFAULT 'Sobre Romeliza',
  	"imagen_id" integer,
  	"historia" jsonb,
  	"mision" varchar,
  	"vision" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "nosotros_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  ALTER TABLE "rutas_horarios_dias" ADD CONSTRAINT "rutas_horarios_dias_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."rutas_horarios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rutas_horarios" ADD CONSTRAINT "rutas_horarios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rutas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rutas" ADD CONSTRAINT "rutas_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "oficinas_servicios" ADD CONSTRAINT "oficinas_servicios_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."oficinas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "oficinas" ADD CONSTRAINT "oficinas_departamento_id_departamentos_id_fk" FOREIGN KEY ("departamento_id") REFERENCES "public"."departamentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_rutas_fk" FOREIGN KEY ("rutas_id") REFERENCES "public"."rutas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_oficinas_fk" FOREIGN KEY ("oficinas_id") REFERENCES "public"."oficinas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_departamentos_fk" FOREIGN KEY ("departamentos_id") REFERENCES "public"."departamentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_reclamaciones_fk" FOREIGN KEY ("reclamaciones_id") REFERENCES "public"."reclamaciones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "configuracion" ADD CONSTRAINT "configuracion_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "configuracion" ADD CONSTRAINT "configuracion_seo_imagen_id_media_id_fk" FOREIGN KEY ("seo_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_slides" ADD CONSTRAINT "home_slides_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_slides" ADD CONSTRAINT "home_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_cifras" ADD CONSTRAINT "home_cifras_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_beneficios" ADD CONSTRAINT "home_beneficios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_beneficios_imagen_id_media_id_fk" FOREIGN KEY ("beneficios_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_cta_final_imagen_id_media_id_fk" FOREIGN KEY ("cta_final_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "encomiendas_servicios_caracteristicas" ADD CONSTRAINT "encomiendas_servicios_caracteristicas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."encomiendas_servicios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "encomiendas_servicios" ADD CONSTRAINT "encomiendas_servicios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."encomiendas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "encomiendas_requisitos" ADD CONSTRAINT "encomiendas_requisitos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."encomiendas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "encomiendas" ADD CONSTRAINT "encomiendas_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "nosotros_valores" ADD CONSTRAINT "nosotros_valores_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."nosotros"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nosotros_flota" ADD CONSTRAINT "nosotros_flota_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "nosotros_flota" ADD CONSTRAINT "nosotros_flota_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."nosotros"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nosotros" ADD CONSTRAINT "nosotros_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "nosotros_rels" ADD CONSTRAINT "nosotros_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."nosotros"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nosotros_rels" ADD CONSTRAINT "nosotros_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "rutas_horarios_dias_order_idx" ON "rutas_horarios_dias" USING btree ("order");
  CREATE INDEX "rutas_horarios_dias_parent_idx" ON "rutas_horarios_dias" USING btree ("parent_id");
  CREATE INDEX "rutas_horarios_order_idx" ON "rutas_horarios" USING btree ("_order");
  CREATE INDEX "rutas_horarios_parent_id_idx" ON "rutas_horarios" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "rutas_slug_idx" ON "rutas" USING btree ("slug");
  CREATE INDEX "rutas_imagen_idx" ON "rutas" USING btree ("imagen_id");
  CREATE INDEX "rutas_updated_at_idx" ON "rutas" USING btree ("updated_at");
  CREATE INDEX "rutas_created_at_idx" ON "rutas" USING btree ("created_at");
  CREATE INDEX "oficinas_servicios_order_idx" ON "oficinas_servicios" USING btree ("order");
  CREATE INDEX "oficinas_servicios_parent_idx" ON "oficinas_servicios" USING btree ("parent_id");
  CREATE INDEX "oficinas_departamento_idx" ON "oficinas" USING btree ("departamento_id");
  CREATE INDEX "oficinas_updated_at_idx" ON "oficinas" USING btree ("updated_at");
  CREATE INDEX "oficinas_created_at_idx" ON "oficinas" USING btree ("created_at");
  CREATE UNIQUE INDEX "departamentos_codigo_idx" ON "departamentos" USING btree ("codigo");
  CREATE INDEX "departamentos_updated_at_idx" ON "departamentos" USING btree ("updated_at");
  CREATE INDEX "departamentos_created_at_idx" ON "departamentos" USING btree ("created_at");
  CREATE INDEX "faqs_updated_at_idx" ON "faqs" USING btree ("updated_at");
  CREATE INDEX "faqs_created_at_idx" ON "faqs" USING btree ("created_at");
  CREATE UNIQUE INDEX "reclamaciones_numero_idx" ON "reclamaciones" USING btree ("numero");
  CREATE INDEX "reclamaciones_updated_at_idx" ON "reclamaciones" USING btree ("updated_at");
  CREATE INDEX "reclamaciones_created_at_idx" ON "reclamaciones" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumb_sizes_thumb_filename_idx" ON "media" USING btree ("sizes_thumb_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_hero_sizes_hero_filename_idx" ON "media" USING btree ("sizes_hero_filename");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_rutas_id_idx" ON "payload_locked_documents_rels" USING btree ("rutas_id");
  CREATE INDEX "payload_locked_documents_rels_oficinas_id_idx" ON "payload_locked_documents_rels" USING btree ("oficinas_id");
  CREATE INDEX "payload_locked_documents_rels_departamentos_id_idx" ON "payload_locked_documents_rels" USING btree ("departamentos_id");
  CREATE INDEX "payload_locked_documents_rels_faqs_id_idx" ON "payload_locked_documents_rels" USING btree ("faqs_id");
  CREATE INDEX "payload_locked_documents_rels_reclamaciones_id_idx" ON "payload_locked_documents_rels" USING btree ("reclamaciones_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "configuracion_logo_idx" ON "configuracion" USING btree ("logo_id");
  CREATE INDEX "configuracion_seo_imagen_idx" ON "configuracion" USING btree ("seo_imagen_id");
  CREATE INDEX "home_slides_order_idx" ON "home_slides" USING btree ("_order");
  CREATE INDEX "home_slides_parent_id_idx" ON "home_slides" USING btree ("_parent_id");
  CREATE INDEX "home_slides_imagen_idx" ON "home_slides" USING btree ("imagen_id");
  CREATE INDEX "home_cifras_order_idx" ON "home_cifras" USING btree ("_order");
  CREATE INDEX "home_cifras_parent_id_idx" ON "home_cifras" USING btree ("_parent_id");
  CREATE INDEX "home_beneficios_order_idx" ON "home_beneficios" USING btree ("_order");
  CREATE INDEX "home_beneficios_parent_id_idx" ON "home_beneficios" USING btree ("_parent_id");
  CREATE INDEX "home_beneficios_imagen_idx" ON "home" USING btree ("beneficios_imagen_id");
  CREATE INDEX "home_cta_final_imagen_idx" ON "home" USING btree ("cta_final_imagen_id");
  CREATE INDEX "encomiendas_servicios_caracteristicas_order_idx" ON "encomiendas_servicios_caracteristicas" USING btree ("_order");
  CREATE INDEX "encomiendas_servicios_caracteristicas_parent_id_idx" ON "encomiendas_servicios_caracteristicas" USING btree ("_parent_id");
  CREATE INDEX "encomiendas_servicios_order_idx" ON "encomiendas_servicios" USING btree ("_order");
  CREATE INDEX "encomiendas_servicios_parent_id_idx" ON "encomiendas_servicios" USING btree ("_parent_id");
  CREATE INDEX "encomiendas_requisitos_order_idx" ON "encomiendas_requisitos" USING btree ("_order");
  CREATE INDEX "encomiendas_requisitos_parent_id_idx" ON "encomiendas_requisitos" USING btree ("_parent_id");
  CREATE INDEX "encomiendas_imagen_idx" ON "encomiendas" USING btree ("imagen_id");
  CREATE INDEX "nosotros_valores_order_idx" ON "nosotros_valores" USING btree ("_order");
  CREATE INDEX "nosotros_valores_parent_id_idx" ON "nosotros_valores" USING btree ("_parent_id");
  CREATE INDEX "nosotros_flota_order_idx" ON "nosotros_flota" USING btree ("_order");
  CREATE INDEX "nosotros_flota_parent_id_idx" ON "nosotros_flota" USING btree ("_parent_id");
  CREATE INDEX "nosotros_flota_imagen_idx" ON "nosotros_flota" USING btree ("imagen_id");
  CREATE INDEX "nosotros_imagen_idx" ON "nosotros" USING btree ("imagen_id");
  CREATE INDEX "nosotros_rels_order_idx" ON "nosotros_rels" USING btree ("order");
  CREATE INDEX "nosotros_rels_parent_idx" ON "nosotros_rels" USING btree ("parent_id");
  CREATE INDEX "nosotros_rels_path_idx" ON "nosotros_rels" USING btree ("path");
  CREATE INDEX "nosotros_rels_media_id_idx" ON "nosotros_rels" USING btree ("media_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "rutas_horarios_dias" CASCADE;
  DROP TABLE "rutas_horarios" CASCADE;
  DROP TABLE "rutas" CASCADE;
  DROP TABLE "oficinas_servicios" CASCADE;
  DROP TABLE "oficinas" CASCADE;
  DROP TABLE "departamentos" CASCADE;
  DROP TABLE "faqs" CASCADE;
  DROP TABLE "reclamaciones" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "configuracion" CASCADE;
  DROP TABLE "home_slides" CASCADE;
  DROP TABLE "home_cifras" CASCADE;
  DROP TABLE "home_beneficios" CASCADE;
  DROP TABLE "home" CASCADE;
  DROP TABLE "encomiendas_servicios_caracteristicas" CASCADE;
  DROP TABLE "encomiendas_servicios" CASCADE;
  DROP TABLE "encomiendas_requisitos" CASCADE;
  DROP TABLE "encomiendas" CASCADE;
  DROP TABLE "nosotros_valores" CASCADE;
  DROP TABLE "nosotros_flota" CASCADE;
  DROP TABLE "nosotros" CASCADE;
  DROP TABLE "nosotros_rels" CASCADE;
  DROP TYPE "public"."enum_rutas_horarios_dias";
  DROP TYPE "public"."enum_rutas_horarios_servicio";
  DROP TYPE "public"."enum_oficinas_servicios";
  DROP TYPE "public"."enum_oficinas_tipo";
  DROP TYPE "public"."enum_faqs_categoria";
  DROP TYPE "public"."enum_reclamaciones_estado";
  DROP TYPE "public"."enum_reclamaciones_tipo_documento";
  DROP TYPE "public"."enum_reclamaciones_tipo_bien";
  DROP TYPE "public"."enum_reclamaciones_tipo";
  DROP TYPE "public"."enum_home_beneficios_icono";`)
}
