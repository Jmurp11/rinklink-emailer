import { IsString, IsNotEmpty } from 'class-validator';

export class GenerateEmailDto {
  @IsString()
  @IsNotEmpty()
  prompt: string;
}
