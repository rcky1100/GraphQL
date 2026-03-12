const { ApolloServer } = require("@apollo/server");
const { startStandaloneServer } = require("@apollo/server/standalone");

//Schema
const typeDefs = `
    type Country {
      code: ID!
      name: String!
    }
    type Author {
      id: ID!
      name: String!
      country: Country!
    }
    type Book {
      id: ID!
      title: String!
      publishedYear: Int
      author: Author
    }
    type Query {
      books: [Book]
      book(id: ID!): Book
    }
`;

const books = [
  { id: "1", title: "The Great Gatsby", publishedYear: 1949, authorID: "a1" },
  { id: "2", title: "1984", publishedYear: 1937, authorID: "a2" },
];

const authors = [
  { id: "a1", name: "George orwell", countryCode: "UK" },
  { id: "a2", name: "J.R.R", countryCode: "UK" },
];

const countries = [
  { code: "UK", name: "United Kingdom" },
  { code: "US", name: "United States" },
];

const resolvers = {
  Query: {
    books: () => books,
    book: (_, args) => {
      return books.find((b) => b.id === args.id);
    },
  },
  Book: {
    author: (parent) => {
      return authors.find((a) => a.id === parent.authorID);
    },
  },
  Author: {
    country: (parent) => {
      return countries.find((a) => a.code === parent.countryCode);
    },
  },
};

const server = new ApolloServer({ typeDefs, resolvers });

startStandaloneServer(server, {
  listen: { port: 4000 },
}).then(() => {
  console.log("Server ready at http://localhost:4000");
});
