import { Module, forwardRef } from '@nestjs/common';
import { WorkspaceGateway } from './websocket.gateway';
import { WsAuthGuard } from './guards/ws-auth.guard';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [forwardRef(() => AuthModule)],
  providers: [WorkspaceGateway, WsAuthGuard],
  exports: [WorkspaceGateway],
})
export class WebsocketModule {}
