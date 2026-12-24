const napraviApp = require("./app");

const PORT = 3000;
const app = napraviApp("kosarka.db");

app.listen(PORT, () => {
  console.log("Sajt radi na http://localhost:" + PORT);
});
