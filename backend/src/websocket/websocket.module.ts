import { Module } from '@nestjs/common';
import { WorkspaceGateway } from './websocket.gateway';
import { WsAuthGuard } from './guards/ws-auth.guard';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  providers: [WorkspaceGateway, WsAuthGuard],
  exports: [WorkspaceGateway],
})
export class WebsocketModule {}
