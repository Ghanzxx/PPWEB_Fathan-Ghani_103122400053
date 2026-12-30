import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export const KATEGORI_LOKASI = [
  'Pegunungan',
  'Bahari',
  'Sejarah',
  'Hutan',
] as const;

export class CreateLokasiDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  nama: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  wilayah: string;

  @IsIn(KATEGORI_LOKASI)
  kategori: (typeof KATEGORI_LOKASI)[number];

  @Type(() => Number)
  @IsLatitude()
  latitude: number;

  @Type(() => Number)
  @IsLongitude()
  longitude: number;

  @IsOptional()
  @IsString()
  deskripsi?: string;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isFavorit?: boolean;
}
