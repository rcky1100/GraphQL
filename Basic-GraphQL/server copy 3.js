const { ApolloServer } = require("@apollo/server");
const { startStandaloneServer } = require("@apollo/server/standalone");

//Schema
const typeDefs = `
    type User {
      id: ID!
      name: String!
    }
    type Query {
      users: [User]
      user(id: ID!): User
    }
`;

const users = [
  { id: "1", name: "Sarah" },
  { id: "2", name: "Mike" },
];

const resolvers = {
  Query: {
    users: () => users,
    user: (_, args) => {
      return users.find((b) => b.id === args.id);
    },
  },
};

const server = new ApolloServer({ typeDefs, resolvers });

startStandaloneServer(server, {
  listen: { port: 4000 },
}).then(() => {
  console.log("Server ready at http://localhost:4000");
});
