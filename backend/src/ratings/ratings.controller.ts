import {
  Controller,
  Post,
  Patch,
  Get,
  Param,
  Body,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { IsInt, Max, Min } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles, RolesGuard } from '../auth/roles.decorator';
import { RatingsService } from './ratings.service';
import { SubmitRatingDto } from './dto/submit-rating.dto';

class UpdateRatingDto {
  @IsInt() @Min(1) @Max(5) rating: number;
}

@Controller('ratings')
@UseGuards(JwtAuthGuard)
export class RatingsController {
  constructor(private readonly svc: RatingsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('user')
  submit(@Request() req, @Body() dto: SubmitRatingDto) {
    return this.svc.submit(req.user.id, dto);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('user')
  update(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRatingDto,
  ) {
    return this.svc.update(id, req.user.id, dto.rating);
  }

  @Get('store/:storeId')
  @UseGuards(RolesGuard)
  @Roles('store_owner', 'admin')
  getForStore(@Param('storeId', ParseIntPipe) storeId: number) {
    return this.svc.getForStore(storeId);
  }
}
