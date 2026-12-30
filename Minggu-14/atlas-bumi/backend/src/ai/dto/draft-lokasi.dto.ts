import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class DraftLokasiDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Teks catatan harus berupa string.' })
  @IsNotEmpty({ message: 'Teks catatan tidak boleh kosong.' })
  @MinLength(10, { message: 'Teks catatan minimal 10 karakter.' })
  @MaxLength(1500, { message: 'Teks catatan maksimal 1500 karakter.' })
  teks: string;
}
