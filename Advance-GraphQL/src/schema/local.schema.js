const { makeExecutableSchema } = require("@graphql-tools/schema");
const typeDefs = require("./index"); // your GraphQL schema string
const resolvers = require("../resolvers"); // your resolvers file

const schema = makeExecutableSchema({
  typeDefs,
  resolvers,
});

module.exports = schema;
