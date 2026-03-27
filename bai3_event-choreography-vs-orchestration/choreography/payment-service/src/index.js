const Redis = require("ioredis");

const redisUrl = process.env.REDIS_URL || "redis://redis:6379";
const eventChannel = process.env.EVENT_CHANNEL || "food.events";
const failRate = Number(process.env.PAYMENT_FAIL_RATE || 0.2);
const delayMs = Number(process.env.PAYMENT_DELAY_MS || 700);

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
    console.log("payment-service subscribed", eventChannel);
});

sub.on("message", async(_channel, message) => {
    const event = JSON.parse(message);
    if (event.type !== "OrderCreated") {
        return;
    }

    await new Promise((resolve) => setTimeout(resolve, delayMs));
    const failed = Math.random() < failRate;

    if (failed) {
        await emit("PaymentFailed", event.orderId, { reason: "payment gateway timeout" });
        console.log("payment failed", event.orderId);
        return;
    }

    await emit("PaymentSucceeded", event.orderId, { transactionId: `tx-${Date.now()}` });
    console.log("payment succeeded", event.orderId);
});