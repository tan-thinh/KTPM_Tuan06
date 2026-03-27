const Redis = require("ioredis");

const redisUrl = process.env.REDIS_URL || "redis://redis:6379";
const eventChannel = process.env.EVENT_CHANNEL || "food.events";
const deliveryDelayMs = Number(process.env.DELIVERY_DELAY_MS || 1200);

const pub = new Redis(redisUrl);
const sub = new Redis(redisUrl);

function emit(type, orderId, payload = {}) {
    const event = {
        type,
        orderId,
        payload,
        timestamp: new Date().toISOString()
    };

    return pub.publish(eventChannel, JSON.stringify(event));
}

sub.subscribe(eventChannel).then(() => {
    console.log("delivery-service subscribed", eventChannel);
});

sub.on("message", async(_channel, message) => {
    const event = JSON.parse(message);
    if (event.type !== "FoodPrepared") {
        return;
    }

    await emit("DeliveryStarted", event.orderId, { riderId: `rider-${Math.floor(Math.random() * 100)}` });
    await new Promise((resolve) => setTimeout(resolve, deliveryDelayMs));
    await emit("Delivered", event.orderId, { deliveredAt: new Date().toISOString() });

    console.log("delivered", event.orderId);
});