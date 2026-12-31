import { describe, expect, it } from "vitest";
import { TOPICS, tasksOf } from "./index";
import { parseTaskLink, taskLink } from "./share";

describe("challenge links", () => {
  it("leads back to every task", () => {
    for (const topic of TOPICS)
      tasksOf(topic).forEach((task, i) => {
        const target = parseTaskLink(new URL(taskLink("https://example.org/app/", task.id)).hash)!;
        expect(target).toMatchObject({ topic: topic.id, id: task.id });
        expect(target.part === "challenge" ? topic.practice.length : target.task).toBe(i);
      });
  });

  it("drops what was in the address before", () =>
    expect(taskLink("https://example.org/?ref=x#task=roots", "x-h")).toBe("https://example.org/#task=x-h"));

  it.each([
    "", "#", "#task=", "#task=nope", "#task=roots&x=1", "#task=ROOTS", "#task=<img src=x>", "#task=%72oots",
    "#task=__proto__", "#task=constructor", `#task=${"a".repeat(100_000)}`, "#other=roots", "#task=roots#task=x-h",
  ])("ignores the hostile or broken link %#", (hash) => expect(parseTaskLink(hash)).toBeNull());
});
