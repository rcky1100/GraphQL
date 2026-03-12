const { ApolloServer } = require("@apollo/server");
const { startStandaloneServer } = require("@apollo/server/standalone");

//Schema
const typeDefs = `
    type User {
      id: ID!
      email: String!
      gender: Gender!
    }
    enum Gender {
      MALE
      FEMALE
      NO_BINARY
      OTHER
    }
    
    interface Address {
      id: ID!
      street: String!
      city: String!
      zip: String!
    }
    type HomeAddress implements Address {
      id: ID!
      street: String!
      city: String!
      zip: String!
      landmark: String
    }
    type OfficeAddress implements Address {
      id: ID!
      street: String!
      city: String!
      zip: String!
      companyName: String
    }

    input CreateUserInput {
      email: String!
      password: String!
      gender: Gender!
    }
    input UpdateUserInput {
      id: ID!
      email: String
      password: String
    }
    type Query {
      users: [User]
      user(id: ID!): User
      addresses: [Address!]!
    }
    type Mutation {
      createUser(input: CreateUserInput!): User!
      updateUser(input: UpdateUserInput!): User!
      deleteUser(id: ID!): Boolean!
    }
`;

const users = [
  { id: "1", email: "Sarah@test.com", gender: "FEMALE" },
  { id: "2", email: "Mike@test.com", gender: "MALE" },
];

const addresses = [
  {
    id: "1",
    street: "123 Park Lane",
    city: "New York",
    zip: "10001",
    landmark: "Near Central Park",
    __typename: "HomeAddress",
  },
  {
    id: "2",
    street: "400 Tech Avenue",
    city: "San Francisco",
    zip: "94107",
    companyName: "TechCorp Inc.",
    __typename: "OfficeAddress",
  },
];

let userIdCounter = 3;
const resolvers = {
  Query: {
    users: () => users,
    user: (_, args) => {
      return users.find((b) => b.id === args.id);
    },
    addresses: () => addresses,
  },
  Mutation: {
    createUser: (_, { input }) => {
      const { email, password, gender } = input;
      const newUser = { id: userIdCounter++, email, gender };
      users.push(newUser);
      return newUser;
    },
    updateUser: (_, { input }) => {
      const user = users.find((u) => u.id === input.id);
      if (!user) {
        return new Error("User not found.");
      }
      if (input.email) {
        user.email = input.email;
      }
      return user;
    },
    deleteUser: (_, { id }) => {
      const index = users.findIndex((u) => u.id === id);
      if (index === -1) {
        return new Error("User not found.");
      }
      users.splice(index, 1);
      console.log(users);
      return true;
    },
  },
};

const server = new ApolloServer({ typeDefs, resolvers });

startStandaloneServer(server, {
  listen: { port: 4000 },
}).then(() => {
  console.log("Server ready at http://localhost:4000");
});
