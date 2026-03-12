const { ApolloServer } = require("@apollo/server");
const { startStandaloneServer } = require("@apollo/server/standalone");

//Schema
const typeDefs = `
    type Book {
        id: ID!
        title: String!
        author: String!
    }
    type Query {
        books: [Book]
        book(id:ID!): Book
    }
`;

const Books = [
  { id: "1", title: "The Great Gatsby", author: "F. Scott" },
  { id: "2", title: "1984", author: "George Orwell" },
];

const resolvers = {
  Query: {
    books: () => Books,
    book: (_, args) => {
      return Books.find((b) => b.id === args.id);
    },
  },
};

const server = new ApolloServer({ typeDefs, resolvers });

startStandaloneServer(server, {
  listen: { port: 4000 },
}).then(() => {
  console.log("Server ready at http://localhost:4000");
});
