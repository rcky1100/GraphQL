require("dotenv").config();
const express = require("express");
const { createServer } = require("http");
const { ApolloServer } = require("apollo-server-express");
const { execute, subscribe } = require("graphql");
const mongoose = require("mongoose");
const { SubscriptionServer } = require("subscriptions-transport-ws");
const rateLimit = require("express-rate-limit");
const schema = require("./schema/local.schema");
const { getUserFromToken } = require("./shared/auth");

const { PORT } = require("./config");
const limiter = rateLimit({
  windowMs: 10 * 1000, // 10 seconds
  max: 5, // max 5 request per IP
  keyGenerator: (req) => req.headers["x-user-id"] || req.ip, //fallback to IP
});
async function startServer() {
  const app = express();
  app.use(limiter); //limit applies globally to all HTTP requests
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");

  const apolloServer = new ApolloServer({
    schema,
    context: ({ req }) => {
      const token = req.headers.authorization || "";
      const result = token.split(" ");
      const user = getUserFromToken(result[1]);
      return { user };
    },
    introspection: true,
    plugins: [
      {
        async requestDidStart() {
          return {
            async executionDidStart() {
              return {
                willResolveField({ info }) {
                  const fieldName = info.fieldName;
                  const start = Date.now();
                  return () => {
                    const duration = Date.now() - start;
                    console.log(`${fieldName} took ${duration}ms`);
                  };
                },
              };
            },
          };
        },
      },
    ],
  });
  await apolloServer.start();
  apolloServer.applyMiddleware({ app });
  const httpServer = createServer(app);
  //setup websocket for subscriptions
  SubscriptionServer.create(
    {
      schema,
      execute,
      subscribe,
    },
    {
      server: httpServer,
      path: apolloServer.graphqlPath,
    },
  );

  httpServer.listen(PORT, () => {
    console.log(`HTTP ready at http://localhost:${PORT}/graphql`);
    console.log(`Subscription ready at ws://localhost:${PORT}/graphql`);
  });
}
startServer();
