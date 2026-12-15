import { createApp, defaultStaticDir } from "./app.js";
import { createRepository } from "./repository.js";

const port = Number(process.env.PORT) || 3001;
const repository = await createRepository();
const app = createApp({ repository, staticDir: defaultStaticDir });

app.listen(port, () => {
  console.log(`API rodando em http://localhost:${port}/api (dados: ${repository.source})`);
});
