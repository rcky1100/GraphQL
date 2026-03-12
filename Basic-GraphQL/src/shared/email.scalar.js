const { GraphQLScalarType, Kind } = require("graphql");
function validateEmail(value) {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const isValid = emailRegex.test(email);
  if (!isValid) throw new TypeError(`Invalid email : ${value}`);
  return value;
}
const EmailScalar = new GraphQLScalarType({
  name: "Email",
  description: "Custom scalar for validating email addresses",
  serialize: validateEmail,
  parseValue: validateEmail,
  parseLiteral(ast) {
    if (ast.kind === Kind.STRING) {
      return validateEmail(ast.value);
    }
    throw new TypeError("Email must be a string");
  },
});

module.exports = {
  EmailScalar,
  EmailTypeDef: `scalar Email`,
};
