const Redis = require("ioredis");

const redisUrl = process.env.REDIS_URL || "redis://redis:6379";
const eventChannel = process.env.EVENT_CHANNEL || "food.events";

const sub = new Redis(redisUrl);

sub.subscribe(eventChannel).then(() => {
    console.log("notification-service subscribed", eventChannel);
});

sub.on("message", (_channel, message) => {
    const event = JSON.parse(message);
    console.log(`[notification] ${event.type} for ${event.orderId}`);
});