const Redis = require("ioredis");

const redisUrl = process.env.REDIS_URL || "redis://redis:6379";
const eventChannel = process.env.EVENT_CHANNEL || "food.events";
const prepDelayMs = Number(process.env.KITCHEN_PREP_DELAY_MS || 1000);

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
    console.log("kitchen-service subscribed", eventChannel);
});

sub.on("message", async(_channel, message) => {
    const event = JSON.parse(message);
    if (event.type !== "PaymentSucceeded") {
        return;
    }

    await emit("KitchenAccepted", event.orderId, { station: "hot-line-1" });
    await new Promise((resolve) => setTimeout(resolve, prepDelayMs));
    await emit("FoodPrepared", event.orderId, { packed: true });

    console.log("food prepared", event.orderId);
});