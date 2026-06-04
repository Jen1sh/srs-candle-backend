import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'y/lib/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'y/lib/auth/decorators/current-user.decorator';
import { OrderService } from 'y/lib/order/order.service';
import { CreateOrderDto } from 'y/lib/order/dtos/create-order.dto';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  async create(@CurrentUser() user: { userId: string }, @Body() dto: CreateOrderDto) {
    return await this.orderService.create(user.userId, dto);
  }

  @Get()
  async findAll(@CurrentUser() user: { userId: string }) {
    return await this.orderService.findAllByUser(user.userId);
  }

  @Get(':id')
  async findOne(@CurrentUser() user: { userId: string }, @Param('id') id: string) {
    return await this.orderService.findOne(user.userId, id);
  }

  @Post(':id/cancel')
  async cancel(@CurrentUser() user: { userId: string }, @Param('id') id: string) {
    return await this.orderService.cancel(user.userId, id);
  }
}
