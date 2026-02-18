create type estado_decision as enum ('accepted', 'accepted_with_warnings', 'rejected');

create table evento_ingestado (
  id bigserial primary key,
  id_evento varchar(128) not null,
  fuente varchar(128) not null,
  ocurrido_en timestamptz not null,
  recibido_en timestamptz not null default now(),
  payload_crudo jsonb not null,
  hash_payload char(64) null,
  version_esquema int not null default 1
);

create unique index ux_evento_ingestado_id_evento on evento_ingestado(id_evento);
create index ix_evento_ingestado_ocurrido_en on evento_ingestado(ocurrido_en);
create index ix_evento_ingestado_fuente on evento_ingestado(fuente);

create table escaneo_paquete_normalizado (
  id bigserial primary key,
  id_evento_ingestado bigint not null references evento_ingestado(id) on delete cascade,
  id_rastreo varchar(128) not null,
  largo_cm numeric(10,2) not null,
  ancho_cm numeric(10,2) not null,
  alto_cm  numeric(10,2) not null,
  peso_kg numeric(10,3) not null,
  volumen_cm3 numeric(18,2) null,
  extras_normalizados jsonb null
);

create unique index ux_escaneo_por_evento on escaneo_paquete_normalizado(id_evento_ingestado);

create table decision_evento (
  id bigserial primary key,
  id_evento_ingestado bigint not null references evento_ingestado(id) on delete cascade,
  estado estado_decision not null,
  decidido_en timestamptz not null default now(),
  contexto_decision jsonb null
);

create unique index ux_decision_por_evento on decision_evento(id_evento_ingestado);
create index ix_decision_estado on decision_evento(estado);

create table motivo_evento (
  codigo varchar(64) primary key,
  descripcion text not null
);

insert into motivo_evento(codigo, descripcion) values
('duplicate_event', 'El id_evento ya fue procesado'),
('invalid_payload', 'Payload inválido o incompleto'),
('invalid_dimensions', 'Dimensiones faltantes o inválidas'),
('out_of_expected_range', 'Dimensiones fuera de rango esperado');

create table decision_motivo (
  id_decision_evento bigint not null references decision_evento(id) on delete cascade,
  codigo_motivo varchar(64) not null references motivo_evento(codigo),
  primary key (id_decision_evento, codigo_motivo)
);
