-- DropForeignKey
ALTER TABLE "exam_sessions" DROP CONSTRAINT "exam_sessions_exam_id_fkey";

-- AlterTable
ALTER TABLE "exam_sessions" ALTER COLUMN "exam_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "exam_sessions" ADD CONSTRAINT "exam_sessions_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE SET NULL ON UPDATE CASCADE;
