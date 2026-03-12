const { GraphQLError } = require("graphql");
const mongoose = require("mongoose");
const pubsub = require("../../shared/pubsub");
const { isAuthorized, isAuthenticated } = require("../../shared/auth");
const User = require("../../models/User");

const encodeCursor = (id) => Buffer.from(id.toString()).toString("base64");
const decodeCursor = (cursor) =>
  Buffer.from(cursor, "base64").toString("ascii");

const resolvers = {
  Query: {
    users: async () => await User.find(),
    user: async (_, args) => {
      return await User.findById(args.id);
    },
    me: (_, __, context) => {
      isAuthenticated(context.user);
      return context.user;
    },
    pagenatedUsers: async (_, { take, after }) => {
      const limit = Math.min(take, 50); // safety limit
      let query = {};
      if (after) {
        const decoded = decodeCursor(after);
        query._id = { $gt: new mongoose.Types.ObjectId(decoded) };
      }
      const users = await User.find(query)
        .sort({ _id: 1 })
        .limit(limit + 1);
      const hasNextPage = users.length > limit;
      const slicedUsers = hasNextPage ? users.slice(0, limit) : users;
      return {
        users: slicedUsers,
        pageInfo: {
          hasNextPage,
          endCursor: slicedUsers.length
            ? encodeCursor(slicedUsers[slicedUsers.length - 1]._id)
            : null,
        },
      };
    },
  },
  Mutation: {
    createUser: async (_, { input }, context) => {
      let { email, password, gender } = input;
      isAuthenticated(context.user);
      //Basic validation
      if (!email || !password) {
        throw new GraphQLError("Email and password are required.", {
          extensions: {
            code: "BAD_USER_INPUT",
            field: "email",
          },
        });
      }
      // Sanitization step
      email = email.trim().toLowerCase(); //Normalize casing
      password = password.trim(); //remove extra spaces
      const user = new User({ email, gender });
      await user.save();
      // Publish the event to the topic
      pubsub.publish("USER_CREATED", { userCreated: user });
      return user;
    },
    updateUser: async (_, { input }) => {
      const user = await User.findById(input.id);
      if (!user) {
        return new Error("User not found.");
      }
      if (input.email) {
        user.email = input.email;
      }
      user.save();
      return user;
    },
    deleteUser: async (_, { id }, context) => {
      isAuthorized(context.user, ["admin"]);
      await User.findByIdAndDelete(id);
      return true;
    },
  },
  Subscription: {
    userCreated: {
      subscribe: () => pubsub.asyncIterableIterator("USER_CREATED"),
    },
  },
};

module.exports = resolvers;
