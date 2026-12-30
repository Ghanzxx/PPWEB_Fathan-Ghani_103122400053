export declare const KATEGORI_LOKASI: readonly ["Pegunungan", "Bahari", "Sejarah", "Hutan"];
export declare class CreateLokasiDto {
    nama: string;
    wilayah: string;
    kategori: (typeof KATEGORI_LOKASI)[number];
    latitude: number;
    longitude: number;
    deskripsi?: string;
    isFavorit?: boolean;
}
