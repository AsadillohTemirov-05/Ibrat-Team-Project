import { SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: true })
export class CallsGateway {
  @WebSocketServer() server: Server;

  // Call this from service logCall()
  emitLogUpdate(log: any) {
    this.server.emit('call-update', log);
  }

  @SubscribeMessage('join')
  handleJoin(client: any) {
    // Optional: Authenticate socket connection
  }
}