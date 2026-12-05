import { hashPassword } from './auth.js';
import { countPosts, findUserByUsername, insertUser, readSeedPosts, seedPosts, setup } from './db.js';
import { listen } from './http.js';
import { authRoutes } from './routes/auth.js';
import { imageRoutes } from './routes/images.js';
import { navRoutes } from './routes/nav.js';
import { pageRoutes } from './routes/pages.js';
import { projectRoutes } from './routes/projects.js';
import { pdfRoutes } from './routes/pdfs.js';
import { postRoutes } from './routes/posts.js';

async function seed() {
  if (!(await findUserByUsername('admin'))) {
    await insertUser('admin', hashPassword('admin'));
  }
  if (await countPosts()) return;
  try {
    await seedPosts(readSeedPosts());
  } catch (error) {
    console.error('seed posts dilewati', error);
  }
}

setup()
  .then(seed)
  .then(() => {
    listen([...authRoutes, ...postRoutes, ...pageRoutes, ...projectRoutes, ...imageRoutes, ...pdfRoutes, ...navRoutes]);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
