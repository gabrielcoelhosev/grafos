export function logger(fastify) {
    fastify.addHook('onRequest', async (request) => {
        request.startTime = Date.now();
    });

    fastify.addHook('onResponse', async (request, response) => {
        const duration = Date.now() - request.startTime;
        const { method, url } = request;
        const { statusCode } = response;

        console.log(`${method} ${url} - ${statusCode} (${duration}ms)`);
    });
}
