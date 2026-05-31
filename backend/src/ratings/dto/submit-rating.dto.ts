import { IsInt, IsNumber, Max, Min } from 'class-validator';

export class SubmitRatingDto {
  @IsNumber()
  store_id: number;

  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;
}
