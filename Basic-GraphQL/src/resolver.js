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
    searchAddresses: () => addresses,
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

module.exports = resolvers;
