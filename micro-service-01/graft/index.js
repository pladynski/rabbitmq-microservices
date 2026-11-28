// Graftcode contract of Micro Service #01's queue consumer (src/rabbit-service.js), hosted by Graftcode Gateway (gg)
// in its own process. gg's RabbitMQ plugin consumes the original 'microService01' queue and calls receiveMessage().
class MicroService01 {
    static receiveMessage(msg) {
        console.log(`In Micro Service #01 we receive the following message: ${msg}`);
        return true;
    }
}

module.exports = { MicroService01 };
