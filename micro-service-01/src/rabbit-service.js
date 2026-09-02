const amqpLib = () => require('amqplib/callback_api');

class RabbitMQService {
    constructor(internalQueue, options) {
        this.internalQueue = internalQueue || 'internalQueue'
        this.connected = false
        this.connection = null
        this.channel = null
        this.url = process.env.RABBIT_URL || 'localhost'
        this.lastReceived = ''
        this.receivedCount = 0
        this.lastSent = ''
        this.sentCount = 0
        this.skipConnect = !!(options && options.skipConnect) || process.env.GRAFT_HOSTED === '1'
        if (!this.skipConnect) {
            this.connectServer()
        }
    }

    async connectServer() {
        return new Promise(async (resolve, reject) => {
            amqpLib().connect(`amqp://${this.url}`, async (error, connection) => {
                if (error) 
                    console.log(error)
                else {
                    this.connection = connection
                    this.connected = true
                    await this.createChannel()
                }
                resolve()
            })
        })
    }

    createChannel() {
        return new Promise(async (resolve, reject) => {
            this.connection.createChannel(async (error, channel) => {
                if (error) {
                    this.connected = false
                    console.log(error)
                }
                this.channel = channel
                await this.subscribeToQueue()
                resolve()
            });
        })
    }

    isConnected() {
        return this.connected
    }

    sendMessage(msg, queue) {
        console.log(`Ìn Micro Service #01 we are about to send the following message: ${msg}`);
        this.lastSent = String(msg)
        this.sentCount = (this.sentCount || 0) + 1
        if (this.channel) {
            this.channel.sendToQueue(queue, Buffer.from(msg));
        }
    }

    handleIncoming(text) {
        const msg = String(text)
        console.log(`In Micro Service #01 we receive the following message: ${msg}`);
        this.lastReceived = msg
        this.receivedCount = (this.receivedCount || 0) + 1
        return msg
    }

    subscribeToQueue() {
        return new Promise(async (resolve, reject) => {
            this.channel.assertQueue(this.internalQueue, {
                durable: false
            });
    
            this.channel.consume(
                this.internalQueue, 
                (msg) => {
                    this.handleIncoming(msg.content.toString());
                }, 
                { noAck: true }
            );
            resolve()
        })
    }
}

module.exports = RabbitMQService
