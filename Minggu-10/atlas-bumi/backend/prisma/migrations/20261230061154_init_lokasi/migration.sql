-- CreateTable
CREATE TABLE "lokasi" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "wilayah" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "deskripsi" TEXT NOT NULL DEFAULT 'Deskripsi belum ditambahkan.',
    "is_favorit" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lokasi_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "lokasi_nama_wilayah_key" ON "lokasi"("nama", "wilayah");
