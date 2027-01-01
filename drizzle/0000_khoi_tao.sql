CREATE TABLE "bai_hoc" (
	"id" text PRIMARY KEY NOT NULL,
	"dao_id" text NOT NULL,
	"thu_tu" integer NOT NULL,
	"ten" text NOT NULL,
	"hinh" text NOT NULL,
	"ghi_nho" jsonb NOT NULL,
	"tu_khoa" jsonb NOT NULL,
	"trang_thai" text DEFAULT 'nhap' NOT NULL,
	"an" boolean DEFAULT false NOT NULL,
	"sua_tren_web" boolean DEFAULT false NOT NULL,
	"hash" text NOT NULL,
	"sua_luc" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cai_dat" (
	"khoa" text PRIMARY KEY NOT NULL,
	"gia_tri" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cau_hoi" (
	"id" text PRIMARY KEY NOT NULL,
	"dao_id" text NOT NULL,
	"bai_hoc_id" text,
	"muc_dich" text NOT NULL,
	"thu_tu" integer NOT NULL,
	"dang" text NOT NULL,
	"ky_nang" text NOT NULL,
	"do_kho" integer NOT NULL,
	"noi_dung" jsonb NOT NULL,
	"trang_thai" text DEFAULT 'nhap' NOT NULL,
	"an" boolean DEFAULT false NOT NULL,
	"sua_tren_web" boolean DEFAULT false NOT NULL,
	"hash" text NOT NULL,
	"sua_luc" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cau_tra_loi" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"luot_lam_id" uuid NOT NULL,
	"cau_hoi_id" text NOT NULL,
	"thu_tu" integer NOT NULL,
	"ban_chup" jsonb NOT NULL,
	"tra_loi" jsonb,
	"cac_lan" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"so_lan" integer DEFAULT 0 NOT NULL,
	"dung" boolean,
	"xong" boolean DEFAULT false NOT NULL,
	"luc" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "dao" (
	"id" text PRIMARY KEY NOT NULL,
	"level" integer NOT NULL,
	"so" integer NOT NULL,
	"ten" text NOT NULL,
	"mo_ta" text NOT NULL,
	"nhan_vat" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "file_pdf" (
	"id" text PRIMARY KEY NOT NULL,
	"dao_id" text NOT NULL,
	"loai" text NOT NULL,
	"khoa_luu" text NOT NULL,
	"hash_nguon" text NOT NULL,
	"kich_thuoc" integer NOT NULL,
	"so_trang" integer NOT NULL,
	"tao_luc" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "giao_dich_sao" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"hoc_sinh_id" uuid NOT NULL,
	"so" integer NOT NULL,
	"khoa" text NOT NULL,
	"ly_do" text NOT NULL,
	"tao_luc" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "giao_vien" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"ten" text NOT NULL,
	"mat_khau_hash" text NOT NULL,
	"tao_luc" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "giao_vien_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "hoc_sinh" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lop_id" uuid NOT NULL,
	"ten" text NOT NULL,
	"avatar" text DEFAULT 'bip' NOT NULL,
	"pin_hash" text NOT NULL,
	"tao_luc" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hop_on_lai" (
	"hoc_sinh_id" uuid NOT NULL,
	"cau_hoi_id" text NOT NULL,
	"moc" integer NOT NULL,
	"den_han" timestamp with time zone NOT NULL,
	CONSTRAINT "hop_on_lai_hoc_sinh_id_cau_hoi_id_pk" PRIMARY KEY("hoc_sinh_id","cau_hoi_id")
);
--> statement-breakpoint
CREATE TABLE "huy_hieu" (
	"hoc_sinh_id" uuid NOT NULL,
	"ma" text NOT NULL,
	"tao_luc" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "huy_hieu_hoc_sinh_id_ma_pk" PRIMARY KEY("hoc_sinh_id","ma")
);
--> statement-breakpoint
CREATE TABLE "lop" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"giao_vien_id" uuid NOT NULL,
	"ten" text NOT NULL,
	"ma" text NOT NULL,
	"level_mo" jsonb DEFAULT '[1]'::jsonb NOT NULL,
	"khoa_tuan_tu" boolean DEFAULT true NOT NULL,
	"dao_tat" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"test_tat" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"tao_luc" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lop_ma_unique" UNIQUE("ma")
);
--> statement-breakpoint
CREATE TABLE "luot_lam" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"hoc_sinh_id" uuid NOT NULL,
	"loai" text NOT NULL,
	"dao_id" text NOT NULL,
	"bai_hoc_id" text,
	"bat_dau" timestamp with time zone DEFAULT now() NOT NULL,
	"het_gio" timestamp with time zone,
	"nop_luc" timestamp with time zone,
	"so_dung" integer,
	"tong" integer NOT NULL,
	"thuong" jsonb
);
--> statement-breakpoint
CREATE TABLE "nhan_vat" (
	"id" text PRIMARY KEY NOT NULL,
	"ten" text,
	"loi_thoai" jsonb,
	"anh" jsonb
);
--> statement-breakpoint
CREATE TABLE "nhap_sai" (
	"khoa" text PRIMARY KEY NOT NULL,
	"so_lan" integer NOT NULL,
	"bat_dau" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "phien" (
	"id" text PRIMARY KEY NOT NULL,
	"vai_tro" text NOT NULL,
	"nguoi_id" uuid NOT NULL,
	"het_han" timestamp with time zone NOT NULL,
	"tao_luc" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "phieu" (
	"id" text PRIMARY KEY NOT NULL,
	"dao_id" text NOT NULL,
	"noi_dung" jsonb NOT NULL,
	"trang_thai" text DEFAULT 'nhap' NOT NULL,
	"an" boolean DEFAULT false NOT NULL,
	"sua_tren_web" boolean DEFAULT false NOT NULL,
	"hash" text NOT NULL,
	"sua_luc" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sticker" (
	"hoc_sinh_id" uuid NOT NULL,
	"nhan_vat" text NOT NULL,
	"tao_luc" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sticker_hoc_sinh_id_nhan_vat_pk" PRIMARY KEY("hoc_sinh_id","nhan_vat")
);
--> statement-breakpoint
CREATE TABLE "the" (
	"id" text PRIMARY KEY NOT NULL,
	"bai_hoc_id" text NOT NULL,
	"thu_tu" integer NOT NULL,
	"noi_dung" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tien_do_bai" (
	"hoc_sinh_id" uuid NOT NULL,
	"bai_hoc_id" text NOT NULL,
	"xem_xong_luc" timestamp with time zone,
	"luyen_xong_luc" timestamp with time zone,
	CONSTRAINT "tien_do_bai_hoc_sinh_id_bai_hoc_id_pk" PRIMARY KEY("hoc_sinh_id","bai_hoc_id")
);
--> statement-breakpoint
CREATE TABLE "tien_do_dao" (
	"hoc_sinh_id" uuid NOT NULL,
	"dao_id" text NOT NULL,
	"phan_tram_cao_nhat" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "tien_do_dao_hoc_sinh_id_dao_id_pk" PRIMARY KEY("hoc_sinh_id","dao_id")
);
--> statement-breakpoint
ALTER TABLE "bai_hoc" ADD CONSTRAINT "bai_hoc_dao_id_dao_id_fk" FOREIGN KEY ("dao_id") REFERENCES "public"."dao"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cau_hoi" ADD CONSTRAINT "cau_hoi_dao_id_dao_id_fk" FOREIGN KEY ("dao_id") REFERENCES "public"."dao"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cau_hoi" ADD CONSTRAINT "cau_hoi_bai_hoc_id_bai_hoc_id_fk" FOREIGN KEY ("bai_hoc_id") REFERENCES "public"."bai_hoc"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cau_tra_loi" ADD CONSTRAINT "cau_tra_loi_luot_lam_id_luot_lam_id_fk" FOREIGN KEY ("luot_lam_id") REFERENCES "public"."luot_lam"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "file_pdf" ADD CONSTRAINT "file_pdf_dao_id_dao_id_fk" FOREIGN KEY ("dao_id") REFERENCES "public"."dao"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "giao_dich_sao" ADD CONSTRAINT "giao_dich_sao_hoc_sinh_id_hoc_sinh_id_fk" FOREIGN KEY ("hoc_sinh_id") REFERENCES "public"."hoc_sinh"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hoc_sinh" ADD CONSTRAINT "hoc_sinh_lop_id_lop_id_fk" FOREIGN KEY ("lop_id") REFERENCES "public"."lop"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hop_on_lai" ADD CONSTRAINT "hop_on_lai_hoc_sinh_id_hoc_sinh_id_fk" FOREIGN KEY ("hoc_sinh_id") REFERENCES "public"."hoc_sinh"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hop_on_lai" ADD CONSTRAINT "hop_on_lai_cau_hoi_id_cau_hoi_id_fk" FOREIGN KEY ("cau_hoi_id") REFERENCES "public"."cau_hoi"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "huy_hieu" ADD CONSTRAINT "huy_hieu_hoc_sinh_id_hoc_sinh_id_fk" FOREIGN KEY ("hoc_sinh_id") REFERENCES "public"."hoc_sinh"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lop" ADD CONSTRAINT "lop_giao_vien_id_giao_vien_id_fk" FOREIGN KEY ("giao_vien_id") REFERENCES "public"."giao_vien"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "luot_lam" ADD CONSTRAINT "luot_lam_hoc_sinh_id_hoc_sinh_id_fk" FOREIGN KEY ("hoc_sinh_id") REFERENCES "public"."hoc_sinh"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "luot_lam" ADD CONSTRAINT "luot_lam_dao_id_dao_id_fk" FOREIGN KEY ("dao_id") REFERENCES "public"."dao"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "luot_lam" ADD CONSTRAINT "luot_lam_bai_hoc_id_bai_hoc_id_fk" FOREIGN KEY ("bai_hoc_id") REFERENCES "public"."bai_hoc"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "phieu" ADD CONSTRAINT "phieu_dao_id_dao_id_fk" FOREIGN KEY ("dao_id") REFERENCES "public"."dao"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sticker" ADD CONSTRAINT "sticker_hoc_sinh_id_hoc_sinh_id_fk" FOREIGN KEY ("hoc_sinh_id") REFERENCES "public"."hoc_sinh"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "the" ADD CONSTRAINT "the_bai_hoc_id_bai_hoc_id_fk" FOREIGN KEY ("bai_hoc_id") REFERENCES "public"."bai_hoc"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tien_do_bai" ADD CONSTRAINT "tien_do_bai_hoc_sinh_id_hoc_sinh_id_fk" FOREIGN KEY ("hoc_sinh_id") REFERENCES "public"."hoc_sinh"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tien_do_bai" ADD CONSTRAINT "tien_do_bai_bai_hoc_id_bai_hoc_id_fk" FOREIGN KEY ("bai_hoc_id") REFERENCES "public"."bai_hoc"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tien_do_dao" ADD CONSTRAINT "tien_do_dao_hoc_sinh_id_hoc_sinh_id_fk" FOREIGN KEY ("hoc_sinh_id") REFERENCES "public"."hoc_sinh"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tien_do_dao" ADD CONSTRAINT "tien_do_dao_dao_id_dao_id_fk" FOREIGN KEY ("dao_id") REFERENCES "public"."dao"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "bai_hoc_dao" ON "bai_hoc" USING btree ("dao_id");--> statement-breakpoint
CREATE INDEX "cau_hoi_dao" ON "cau_hoi" USING btree ("dao_id");--> statement-breakpoint
CREATE INDEX "cau_hoi_bai" ON "cau_hoi" USING btree ("bai_hoc_id");--> statement-breakpoint
CREATE UNIQUE INDEX "tra_loi_luot_thu_tu" ON "cau_tra_loi" USING btree ("luot_lam_id","thu_tu");--> statement-breakpoint
CREATE INDEX "tra_loi_cau" ON "cau_tra_loi" USING btree ("cau_hoi_id");--> statement-breakpoint
CREATE UNIQUE INDEX "dao_level_so" ON "dao" USING btree ("level","so");--> statement-breakpoint
CREATE UNIQUE INDEX "sao_khong_trung" ON "giao_dich_sao" USING btree ("hoc_sinh_id","khoa");--> statement-breakpoint
CREATE UNIQUE INDEX "hoc_sinh_lop_ten" ON "hoc_sinh" USING btree ("lop_id","ten");--> statement-breakpoint
CREATE INDEX "luot_hoc_sinh" ON "luot_lam" USING btree ("hoc_sinh_id","dao_id");--> statement-breakpoint
CREATE INDEX "phien_nguoi" ON "phien" USING btree ("nguoi_id");--> statement-breakpoint
CREATE INDEX "the_bai" ON "the" USING btree ("bai_hoc_id");