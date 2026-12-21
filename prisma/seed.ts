import { PrismaClient } from "@prisma/client";
import { categories } from "../src/lib/categories";
import { questionBank } from "../src/lib/question-bank";

const prisma = new PrismaClient();

async function main() {
  const quizzes = new Map<string, string>();
  for (const category of categories) {
    const savedCategory = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, description: category.description },
      create: { name: category.name, description: category.description, slug: category.slug },
    });
    const quiz = await prisma.quiz.findFirst({ where: { categoryId: savedCategory.id }, orderBy: { createdAt: "asc" } });
    const savedQuiz = quiz
      ? await prisma.quiz.update({
          where: { id: quiz.id },
          data: {
            title: `${category.name}: The Essentials`,
            description: category.description,
            difficulty: "MEDIUM",
            featured: ["artists", "nepali-rock", "nepali-folk-music"].includes(category.slug),
          },
        })
      : await prisma.quiz.create({
          data: {
            title: `${category.name}: The Essentials`,
            description: category.description,
            categoryId: savedCategory.id,
            difficulty: "MEDIUM",
            featured: ["artists", "nepali-rock", "nepali-folk-music"].includes(category.slug),
          },
        });
    quizzes.set(category.name, savedQuiz.id);
  }

  for (const category of categories) {
    const quizId = quizzes.get(category.name);
    if (!quizId) continue;
    const items = questionBank.filter((question) => question.category === category.name);
    await prisma.question.deleteMany({ where: { quizId } });
    await prisma.question.createMany({
      data: items.map((question) => ({
        quizId,
        questionText: question.questionText,
        optionA: question.options[0],
        optionB: question.options[1],
        optionC: question.options[2],
        optionD: question.options[3],
        correctOption: question.correctOption,
        explanation: question.explanation,
        difficulty: question.difficulty,
      })),
    });
    await prisma.quiz.update({ where: { id: quizId }, data: { totalQuestions: items.length } });
  }

  const weeklyQuizId = quizzes.get("Nepali Folk Music");
  if (weeklyQuizId) {
    const now = new Date();
    const challenge = await prisma.challenge.findFirst({
      where: { title: "This Week in Nepali Folk" },
      orderBy: { startDate: "desc" },
    });
    const dates = { startDate: now, endDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) };
    if (challenge) {
      await prisma.challenge.update({
        where: { id: challenge.id },
        data: { description: "A week of folk sounds, instruments, and stories. Take the challenge and share your score.", quizId: weeklyQuizId, ...dates },
      });
    } else {
      await prisma.challenge.create({
        data: { title: "This Week in Nepali Folk", description: "A week of folk sounds, instruments, and stories. Take the challenge and share your score.", quizId: weeklyQuizId, ...dates },
      });
    }
  }
  console.log(`Seeded ${categories.length} categories and ${questionBank.length} Nepali music questions.`);
}

main()
  .catch((error) => {
    console.error("Database seed failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
