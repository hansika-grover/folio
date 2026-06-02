import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database…");

  // Create admin user
  const hashedPassword = await bcrypt.hash("admin123!", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@folio.blog" },
    update: {},
    create: {
      email: "admin@folio.blog",
      name: "The Author",
      password: hashedPassword,
      role: "ADMIN",
      bio: "Writer, builder, thinker. I write about the things I care about.",
      github: "yourgithub",
      twitter: "yourtwitter",
    },
  });
  console.log("✅ Admin user:", admin.email);

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: "engineering" },
      update: {},
      create: { name: "Engineering", slug: "engineering", description: "Software, systems, and code." },
    }),
    prisma.category.upsert({
      where: { slug: "design" },
      update: {},
      create: { name: "Design", slug: "design", description: "Visual craft and UX thinking." },
    }),
    prisma.category.upsert({
      where: { slug: "essays" },
      update: {},
      create: { name: "Essays", slug: "essays", description: "Longer-form thinking." },
    }),
  ]);
  console.log(`✅ ${categories.length} categories`);

  // Create tags
  const tagNames = ["typescript", "nextjs", "react", "css", "product", "writing", "tools"];
  const tags = await Promise.all(
    tagNames.map((name) =>
      prisma.tag.upsert({
        where: { slug: name },
        update: {},
        create: { name, slug: name },
      })
    )
  );
  console.log(`✅ ${tags.length} tags`);

  // Create sample posts
  const post1 = await prisma.post.upsert({
    where: { slug: "the-design-system-that-got-out-of-hand" },
    update: {},
    create: {
      title: "The Design System That Got Out of Hand",
      slug: "the-design-system-that-got-out-of-hand",
      excerpt: "What started as a handful of reusable components turned into a three-month detour. Here's what I learned.",
      content: `<h2>How it started</h2><p>Every project eventually reaches the moment where you copy-paste a button for the fourth time and think: there has to be a better way. Ours came during a product sprint where three engineers were writing three different versions of the same modal component.</p><p>The decision to build a design system felt obvious. What followed was less obvious.</p><h2>The scope creep problem</h2><p>The first week was productive. We had a <code>Button</code>, an <code>Input</code>, a <code>Modal</code>. Clean, documented, tested. Then someone added a <code>Toast</code>. Then a <code>DatePicker</code>. Then someone wanted tokens. Then someone wanted Figma parity.</p><blockquote>The problem with design systems isn't starting them. It's knowing when to stop.</blockquote><h2>What we'd do differently</h2><p>Start with constraints, not components. Ask: what are the three things we rebuild most? Build only those. Document them well. Ship something.</p><p>The biggest mistake is treating a design system like a product that needs to be complete before it's useful. The best systems I've seen grew organically from real usage — not from a comprehensive roadmap.</p><h2>The takeaway</h2><p>A design system is a living document, not a library release. The moment you start building it for its own sake rather than for the products it serves, you've lost the thread.</p>`,
      status: "PUBLISHED",
      featured: true,
      readingTime: 5,
      publishedAt: new Date("2025-02-15"),
      authorId: admin.id,
      categories: { connect: [{ id: categories[1].id }] },
      tags: { connect: [{ id: tags[4].id }, { id: tags[2].id }] },
    },
  });

  const post2 = await prisma.post.upsert({
    where: { slug: "on-shipping-small" },
    update: {},
    create: {
      title: "On Shipping Small",
      slug: "on-shipping-small",
      excerpt: "There's a version of ambition that paralyzes. The cure is knowing how to make things small enough to finish.",
      content: `<h2>The unfinished graveyard</h2><p>Every developer I know has a folder of abandoned projects. I have seventeen. What they share is not lack of effort or intention — it's that they were too large to finish in the context of a regular life.</p><p>The insight that changed my output wasn't about productivity systems or focus techniques. It was simpler: <strong>make the thing smaller</strong>.</p><h2>What small actually means</h2><p>Small doesn't mean unambitious. It means scoped. A small project is one you can describe in a sentence, finish in a weekend, and explain to someone in two minutes.</p><p>The discipline isn't in the finishing — it's in the scoping. The hard work happens before you write a line of code.</p><h2>Some heuristics</h2><p>If you can't describe it in one sentence, it's too big. If it requires more than one new technology, split it. If you've been "almost done" for more than two weeks, you've already lost.</p><p>Ship the 80% version. Iterate in public. Most features that feel critical in planning turn out to be irrelevant in use.</p>`,
      status: "PUBLISHED",
      readingTime: 4,
      publishedAt: new Date("2025-03-01"),
      authorId: admin.id,
      categories: { connect: [{ id: categories[2].id }] },
      tags: { connect: [{ id: tags[5].id }, { id: tags[4].id }] },
    },
  });

  const post3 = await prisma.post.upsert({
    where: { slug: "building-with-the-app-router" },
    update: {},
    create: {
      title: "Six Months with the Next.js App Router",
      slug: "building-with-the-app-router",
      excerpt: "The App Router changed how I think about data fetching, caching, and component architecture. Here's an honest assessment.",
      content: `<h2>The mental model shift</h2><p>After six months of building production applications with the App Router, the thing that changed most wasn't my code — it was my mental model. Thinking in Server Components requires a different kind of discipline.</p><p>The old question was: where does this state live? The new question is: does this even need to be state?</p><h2>What actually works well</h2><p>Co-locating data fetching with the component that needs it is genuinely good. No more prop drilling. No more global state for things that are really just server data. The data waterfall problem is largely solved when you think in parallel fetches.</p><pre><code class="language-typescript">// This is clean. Data lives where it's used.
async function PostList() {
  const posts = await prisma.post.findMany();
  return posts.map(post => &lt;PostCard key={post.id} post={post} /&gt;);
}</code></pre><h2>The rough edges</h2><p>Caching is still genuinely confusing. The interplay between <code>fetch</code> cache, <code>revalidate</code>, and <code>dynamic</code> route config has caught me out more than once. The mental model isn't wrong, but the documentation doesn't match the nuance of real applications.</p><p>Client/server boundaries also require constant vigilance. It's easy to accidentally pull a large dependency into the client bundle because one leaf component needed an event handler.</p><h2>The verdict</h2><p>Worth it. The co-location story alone is worth the migration cost for new projects. For existing Pages Router apps: wait for your next major feature and build it in App Router first. Don't rewrite. Incremental adoption is the right path.</p>`,
      status: "PUBLISHED",
      readingTime: 7,
      publishedAt: new Date("2025-03-20"),
      authorId: admin.id,
      categories: { connect: [{ id: categories[0].id }] },
      tags: { connect: [{ id: tags[1].id }, { id: tags[0].id }, { id: tags[2].id }] },
    },
  });

  await prisma.post.upsert({
    where: { slug: "the-case-for-boring-technology" },
    update: {},
    create: {
      title: "The Case for Boring Technology",
      slug: "the-case-for-boring-technology",
      excerpt: "New tools are exciting. Maintained, documented, debuggable tools are what actually ships products.",
      content: `<p>There's a kind of status in the developer community that attaches to novelty. Using the newest framework, the freshest database, the hottest runtime — it signals membership, curiosity, technical sophistication.</p><p>I've made this mistake. I've also watched teams make this mistake at scale, and the pattern is consistent: the new thing is exciting for two weeks, useful for a month, and a liability for a year.</p><h2>What boring means</h2><p>Boring technology isn't old or bad. It's technology that has accumulated enough real-world usage that its failure modes are understood. Postgres is boring. React is boring. Node.js is boring. These are also remarkably good tools.</p><p>The test isn't age — it's: can I search Stack Overflow and find my exact error message with five upvoted answers?</p><h2>When to reach for new</h2><p>There are legitimate reasons to adopt newer tools: they genuinely solve a problem you have (not a hypothetical future problem), they're mature enough to have documentation and community, and the learning cost is offset by the capability gain.</p><p>The mistake is treating novelty itself as the value.</p>`,
      status: "PUBLISHED",
      readingTime: 5,
      publishedAt: new Date("2025-04-05"),
      authorId: admin.id,
      categories: { connect: [{ id: categories[0].id }] },
      tags: { connect: [{ id: tags[6].id }, { id: tags[4].id }] },
    },
  });

  // Draft post
  await prisma.post.upsert({
    where: { slug: "notes-on-focus" },
    update: {},
    create: {
      title: "Notes on Focus",
      slug: "notes-on-focus",
      excerpt: "A working draft of everything I've learned about doing hard work.",
      content: `<p>Work in progress…</p>`,
      status: "DRAFT",
      readingTime: 3,
      authorId: admin.id,
      categories: { connect: [{ id: categories[2].id }] },
      tags: { connect: [{ id: tags[5].id }] },
    },
  });

  console.log("✅ Sample posts created");
  console.log("\n🎉 Seed complete!");
  console.log("   Admin email: admin@folio.blog");
  console.log("   Admin password: admin123!");
  console.log("   ⚠️  Change your password in Settings after first login.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
