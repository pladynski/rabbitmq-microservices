const amqp = require('amqplib/callback_api');
const { GraftConfig, MicroService02 } = require('@graft/npm-rabbitmq-micro-service-02');

// Graftcode: Micro Service #02 graft calls travel over the same broker and its 'microService02' queue (RabbitMQ plugin)
GraftConfig.setConfig(JSON.stringify({ configurations: { '@graft/npm-rabbitmq-micro-service-02': { plugin: {
    name: 'RabbitmqPlugin', host: process.env.RABBIT_URL || 'localhost', port: 5672, queue: 'microService02',
    user: 'guest', password: 'guest', vhost: '/' } } } }));

class RabbitMQService {
    constructor(internalQueue) {
        this.internalQueue = internalQueue || 'internalQueue'
        this.connected = false
        this.connection = null
        this.channel = null
        this.url = process.env.RABBIT_URL || 'localhost'
        this.connectServer()
    }

    async connectServer() {
        return new Promise(async (resolve, reject) => {
            amqp.connect(`amqp://${this.url}`, async (error, connection) => {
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
        MicroService02.receiveMessage(msg).catch(console.error); // queue is 'microService02'
    }

    subscribeToQueue() {
        return new Promise(async (resolve, reject) => {
            this.channel.assertQueue(this.internalQueue, {
                durable: false
            });
            // Graftcode: this queue's consumer runs in gg (npm run graft, RabbitMQ plugin)
            resolve()
        })
    }
}

module.exports = RabbitMQService
