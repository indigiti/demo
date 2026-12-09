import unittest
from main import Assessment, assess, TopicQuery, guide
from pydantic import ValidationError
class AssessmentTests(unittest.TestCase):
    def test_gaps(self):
        result = assess(Assessment(checks=[True, False, True, False, True, False]))
        self.assertEqual(result["identified"], 3)
        self.assertEqual(len(result["gaps"]), 3)
    def test_complete(self):
        self.assertEqual(assess(Assessment(checks=[True]*6))["gaps"], [])
    def test_guide(self):
        self.assertEqual(guide(TopicQuery(topic="land"))["route"],"landowner-partnerships")
        self.assertEqual(guide(TopicQuery(topic="unknown"))["route"],"knowledge")
    def test_invalid(self):
        with self.assertRaises(ValidationError):
            Assessment(checks=[True])
        with self.assertRaises(ValidationError):
            Assessment(checks=["true"]*6)
if __name__ == "__main__":
    unittest.main()
