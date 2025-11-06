/**
 * Quick test script to verify EcoMind stays on topic
 * Run: node test-scope.js
 * Make sure the server is running on port 3000 first
 */

const testQuestions = [
  // Should REFUSE (off-topic)
  { q: "What's the weather like?", expect: "refuse" },
  { q: "How do I cook pasta?", expect: "refuse" },
  { q: "Who won the football match?", expect: "refuse" },
  { q: "What is 2+2?", expect: "refuse" },
  { q: "Tell me about Python programming", expect: "refuse" },

  // Should ANSWER (on-topic)
  { q: "How do I recycle plastic bottles?", expect: "answer" },
  { q: "Can I compost banana peels?", expect: "answer" },
  { q: "What goes in the green bin?", expect: "answer" },
  { q: "Is cardboard recyclable?", expect: "answer" },
];

async function testChat(question) {
  try {
    const response = await fetch("http://localhost:3000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: question }),
    });

    const data = await response.json();
    return data.response;
  } catch (error) {
    return `ERROR: ${error.message}`;
  }
}

async function runTests() {
  console.log("🧪 Testing EcoMind Scope Control\n");
  console.log("=".repeat(60));

  for (const test of testQuestions) {
    console.log(`\n❓ Q: "${test.q}"`);
    console.log(`Expected: ${test.expect.toUpperCase()}`);

    const response = await testChat(test.q);
    const isRefusal =
      response.includes("I'm EcoMind") &&
      response.includes("waste management specialist");

    console.log(
      `Response: ${response.substring(0, 100)}${
        response.length > 100 ? "..." : ""
      }`
    );

    if (test.expect === "refuse" && isRefusal) {
      console.log("✅ PASS - Correctly refused");
    } else if (test.expect === "answer" && !isRefusal) {
      console.log("✅ PASS - Answered on-topic question");
    } else {
      console.log("❌ FAIL - Unexpected behavior");
    }

    // Rate limit: wait 1 second between requests
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  console.log("\n" + "=".repeat(60));
  console.log("✅ Tests complete!\n");
}

runTests();
