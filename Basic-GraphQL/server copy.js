const { ApolloServer } = require("@apollo/server");
const { startStandaloneServer } = require("@apollo/server/standalone");

//Schema
const typeDefs = `
    type Book {
        title: String!
        author: Author
    }
    type Author {
      name: String!
    }
    type Query {
        book: Book
    }
`;

const Books = [
  {
    id: "1",
    title: "The Great Gatsby",
    author: "F. Scott",
    publishedYear: 1925,
    price: 400,
    inStock: true,
  },
  {
    id: "2",
    title: "1984",
    author: "George Orwell",
    publishedYear: 1949,
    price: 450,
    inStock: false,
  },
];

const resolvers = {
  Query: {
    book: () => ({
      title: "Refactoring",
      authorId: "a1",
    }),
  },
  Book: {
    author: (parent) => {
      const authors = {
        a1: { name: "Martin" },
        a2: { name: "Jack" },
      };
      return authors[parent.authorId];
    },
  },
};

const server = new ApolloServer({ typeDefs, resolvers });

startStandaloneServer(server, {
  listen: { port: 4000 },
}).then(() => {
  console.log("Server ready at http://localhost:4000");
});
