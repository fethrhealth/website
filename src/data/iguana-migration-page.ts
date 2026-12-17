/**
 * Copy and data for /iguana-migration (launch version, Dec 2026). Built from review version V10 with the changes from
 * Yitzhak's Dec 17 review. Sources and decisions: the Iguana page record in Drive.
 * Product screens are from a Fethr test environment with made-up data. Use-case examples are illustrative.
 */

export type NodeId = 'receive' | 'filter' | 'module' | 'rules' | 'north' | 'south' | 'check' | 'deliver' | 'hold'

export const nodes: { id: NodeId; line: number; title: string; detail: string }[] = [
  {
    "id": "receive",
    "line": 4,
    "title": "Receive messages",
    "detail": "HL7 from each site"
  },
  {
    "id": "filter",
    "line": 10,
    "title": "Filter by type",
    "detail": "Keep the events you need"
  },
  {
    "id": "module",
    "line": 0,
    "title": "Partner rules",
    "detail": "From your shared module"
  },
  {
    "id": "rules",
    "line": 11,
    "title": "Route by site",
    "detail": "Apply each partner’s rules"
  },
  {
    "id": "north",
    "line": 13,
    "title": "Map for site A",
    "detail": "Reshape fields"
  },
  {
    "id": "south",
    "line": 13,
    "title": "Map for site B",
    "detail": "Reshape fields"
  },
  {
    "id": "check",
    "line": 18,
    "title": "Check exceptions",
    "detail": "Validate before sending"
  },
  {
    "id": "deliver",
    "line": 22,
    "title": "Deliver",
    "detail": "To the receiving system"
  },
  {
    "id": "hold",
    "line": 19,
    "title": "Hold back",
    "detail": "Doesn’t meet the rules"
  }
]

export const DEMO = {
  "short": "Book a demo",
  "long": "Book a 15-minute demo"
}

export const SCRIPT = [
  "local partner = require 'partner'",
  "",
  "local function split(s, sep) ··· end",
  "",
  "function main(Data)",
  "   local lines = {}",
  "   for line in Data:gmatch(\"[^\\r\\n]+\") do lines[#lines+1] = line end",
  "   local h = split(lines[1] or \"\", \"|\")",
  "   if h[1] ~= \"MSH\" or h[11] ~= \"P\" then return end",
  "   local event = split(h[9] or \"\", \"^\")",
  "   if event[1] ~= \"ADT\" then return end",
  "   local rule = partner.lookup(h[4], event[2])",
  "   if not rule then return end",
  "   h[5], h[6] = \"CENSUS\", rule.to",
  "   lines[1] = table.concat(h, \"|\")",
  "   for n, line in ipairs(lines) do",
  "      local f = split(line, \"|\")",
  "      if f[1] == \"PID\" then",
  "         local id = partner.pick(f[4] or \"\", rule)",
  "         if not id then return end",
  "         f[4] = id",
  "         lines[n] = table.concat(f, \"|\")",
  "         queue.push{data=table.concat(lines, \"\\r\") .. \"\\r\"}",
  "         return",
  "      end",
  "   end",
  "end"
]

export const beyond = {
  "heading": "Your interfaces are just the beginning.",
  "lead": "The same platform you use to connect your systems can help you automate the processes that span them. Describe what you want to accomplish, and Fethr’s AI helps you build the workflow.",
  "map": [
    [
      {
        "icon": "file",
        "title": "New file or message",
        "detail": "Start when something arrives"
      },
      {
        "icon": "clock",
        "title": "On a schedule",
        "detail": "Start at a set time"
      },
      {
        "icon": "webhook",
        "title": "Incoming request",
        "detail": "Start from another system"
      }
    ],
    [
      {
        "icon": "download",
        "title": "Collect data",
        "detail": "From a server or an EHR"
      },
      {
        "icon": "read",
        "title": "Read the contents",
        "detail": "Documents, files or HL7"
      },
      {
        "icon": "user",
        "title": "Match the patient",
        "detail": "Look up and verify identity"
      }
    ],
    [
      {
        "icon": "map",
        "title": "Map and transform",
        "detail": "Reshape fields and codes"
      },
      {
        "icon": "search",
        "title": "Query the EHR",
        "detail": "Find records or openings"
      },
      {
        "icon": "ai",
        "title": "Interpret with AI",
        "detail": "Extract or review content"
      }
    ],
    [
      {
        "icon": "check",
        "title": "Check your rules",
        "detail": "Validate before sending"
      },
      {
        "icon": "people",
        "title": "Staff review",
        "detail": "A person approves or corrects"
      },
      {
        "icon": "confirm",
        "title": "Confirm details",
        "detail": "Check the request again"
      }
    ],
    [
      {
        "icon": "database",
        "title": "Update the EHR",
        "detail": "Write back approved data"
      },
      {
        "icon": "reply",
        "title": "Send a response",
        "detail": "Back to the requester"
      },
      {
        "icon": "send",
        "title": "Deliver a file",
        "detail": "To a partner or a team"
      }
    ]
  ],
  "projects": [
    {
      "id": "fax",
      "label": "Fax intake",
      "prompt": "Turn incoming faxes into structured clinical data.",
      "path": [
        0,
        1,
        2,
        1,
        0
      ],
      "details": [
        "A fax or PDF arrives",
        "Read the pages with OCR",
        "Pull out structured fields",
        "Verify the patient and the data",
        "File the data and the original"
      ]
    },
    {
      "id": "voice",
      "label": "Voice scheduling",
      "prompt": "Connect our voice agent to appointment scheduling.",
      "path": [
        2,
        2,
        1,
        2,
        1
      ],
      "details": [
        "Your voice agent calls Fethr",
        "Verify the caller’s identity",
        "Find available appointments",
        "Confirm the time with the caller",
        "Request the booking and reply"
      ]
    },
    {
      "id": "audit",
      "label": "Chart reviews",
      "prompt": "Review a sample of charts each month for missing documentation.",
      "path": [
        1,
        0,
        2,
        1,
        2
      ],
      "details": [
        "Run once a month",
        "Pull a sample of charts",
        "Look for incomplete notes",
        "Confirm each finding",
        "Share the finished report"
      ]
    },
    {
      "id": "supply",
      "label": "Supply chain",
      "prompt": "Keep our supply item details and prices current in our EHR.",
      "path": [
        0,
        1,
        0,
        0,
        0
      ],
      "details": [
        "An item or price changes",
        "Read the item record",
        "Match your EHR’s format",
        "Catch missing codes or prices",
        "Update items used for billing"
      ]
    },
    {
      "id": "records",
      "label": "Records requests",
      "prompt": "Route medical records requests from intake to delivery.",
      "path": [
        2,
        2,
        1,
        1,
        1
      ],
      "details": [
        "A provider requests records",
        "Find the right patient",
        "Gather the requested records",
        "Approve what’s released",
        "Send records to the provider"
      ]
    },
    {
      "id": "files",
      "label": "File transfers",
      "prompt": "Move scheduled files between our hospital and its partners.",
      "path": [
        1,
        0,
        0,
        0,
        2
      ],
      "details": [
        "Run every night",
        "Pick up files over SFTP",
        "Rename or reformat each file",
        "Confirm the files are complete",
        "Drop them on the partner’s server"
      ]
    }
  ],
  "note": "Illustrative workflows. Document AI and agent features are still in development, and voice requires a third-party service.",
  "draft": [
    "Draft workflow",
    "Ready for your review"
  ]
}

export const closing = {
  "heading": "Move to an engine",
  "accent": "that does more.",
  "lead": "A short demo can change the way you think about your interface engine.",
  "body": "We’ll show you how Fethr works, talk through your move from Iguana and explore what else you could build with it.",
  "sticky": "Spend 15 minutes with us. See what Fethr can do."
}

export const concepts = [
  {
    "label": "Shared modules",
    "detail": "Logic your scripts share",
    "line": 0
  },
  {
    "label": "Routing conditions",
    "detail": "Which messages to keep",
    "line": 10
  },
  {
    "label": "Partner rules",
    "detail": "What each site expects",
    "line": 11
  },
  {
    "label": "Mappings",
    "detail": "Which fields to change",
    "line": 13
  },
  {
    "label": "Exceptions",
    "detail": "When to hold a message",
    "line": 19
  }
]

export const control = {
  "heading": "Your engineers stay in control.",
  "lead": "Rebuilding an interface is only part of the migration. Knowing that it behaves as expected is what allows you to make the switch with confidence.",
  "steps": [
    {
      "title": "Inspect and edit",
      "body": "Open any step to see the generated logic and change it where needed.",
      "alt": "A workflow in Fethr. Its mapping step opens into an editor, where the rules for which site sent a message and which patient ID to use appear as editable rows."
    },
    {
      "title": "Test with your messages",
      "body": "Run sample messages and see exactly what changes.",
      "alt": "A test in Fethr. The incoming message has two patient IDs. The outgoing message keeps one and has a new destination."
    },
    {
      "title": "Compare results",
      "body": "Check Fethr’s output against Iguana’s, including your known edge cases, and resolve differences before you go live.",
      "alt": "An edge case first: a message with no usable patient ID is held back, as the Lua expects. Then all seven sample messages: three are sent with the same result, and four are held back as expected."
    },
    {
      "title": "Publish when you’re ready",
      "body": "Changes wait in staging until your team decides to publish them.",
      "alt": "The workflow staged in Fethr, with the note “Not live until staged changes are published” and the Publish button."
    }
  ],
  "labels": {
    "open": "Open any step",
    "site": "Rule: which site sent it",
    "id": "Rule: which patient ID to use",
    "in": "In: two patient IDs",
    "out": "Out: one ID and a new destination",
    "staged": "Staged, not live",
    "publish": "Your team publishes"
  }
}

export const faq = {
  "heading": "Questions about moving from Iguana?",
  "items": [
    {
      "id": "lua",
      "question": "Do I need to rewrite my Lua scripts?",
      "answer": "Your existing Lua scripts serve as the starting point for Fethr’s AI to help rebuild your interfaces. Your engineers review and refine the resulting workflows. Fethr does not execute Lua directly."
    },
    {
      "id": "gradual",
      "question": "Can I migrate gradually?",
      "answer": "Yes. You can run Fethr alongside Iguana, validate individual interfaces and move production traffic in phases."
    },
    {
      "id": "ai",
      "question": "Do I need an AI subscription to use Fethr’s AI building features?",
      "answer": "No."
    },
    {
      "id": "code",
      "question": "Can I still write my own code?",
      "answer": "Yes. Fethr combines visual workflow building with code nodes for custom logic."
    },
    {
      "id": "data",
      "question": "Where does my data go?",
      "answer": "Fethr runs in your environment. If you use AI capabilities, data sent to a model is handled by your chosen AI provider under your organization’s agreement with that provider."
    },
    {
      "id": "plan",
      "question": "Can you help us plan our migration?",
      "answer": "Yes. We can work through your existing interfaces, migration priorities and technical requirements together."
    }
  ]
}

export const form = {
  "heading": "Prefer to get in touch first?",
  "body": "Tell us a little about your Iguana environment and we’ll follow up.",
  "channels": "Approximate number of Iguana channels (optional)",
  "options": [
    {
      "value": "1–10",
      "label": "1-10"
    },
    {
      "value": "11–50",
      "label": "11-50"
    },
    {
      "value": "51–150",
      "label": "51-150"
    },
    {
      "value": "151+",
      "label": "151+"
    }
  ],
  "submit": "Get in touch",
  "help": "Please don’t include patient information or confidential interface data.",
  "errors": {
    "firstName": "Enter your first name.",
    "lastName": "Enter your last name.",
    "email": "Enter a valid work email.",
    "organization": "Enter your organization."
  },
  "done": {
    "title": "Thanks. We’ll be in touch soon.",
    "body": "Someone from Fethr will reply to your work email.",
    "again": "Back to the form"
  },
  "sending": "Sending…",
  "failed": "Something went wrong. Please try again, or book a demo instead."
}

export const hero = {
  "title": "Migrate from Iguana | HL7 & FHIR Interface Engine | Fethr",
  "description": "Migrate from Iguana to Fethr's HL7 and FHIR interface engine and automation platform. Build from your existing Lua scripts with AI-assisted tools.",
  "first": "Migrate from Iguana",
  "accent": "without losing what works.",
  "hook": "Your Lua scripts hold years of partner-specific rules and edge cases. Moving to a new engine shouldn’t mean rediscovering them one failed message at a time.",
  "body": "Fethr is an HL7 and FHIR interface engine and healthcare automation platform that runs in your environment. Its AI helps turn your existing Lua scripts into workflows your engineers can review, refine and test before going live. And once your systems are connected, explore ",
  "from": "Your Lua script",
  "bodyLink": {
    "label": "what else Fethr can automate",
    "href": "#beyond"
  },
  "bodyEnd": ".",
  "social": {
    "title": "Migrate from Iguana without losing what works.",
    "description": "Start with your existing Lua scripts. Build workflows your engineers can review, test and control, then explore what else Fethr can automate."
  }
}

export const lua = {
  "heading": "Your Lua scripts are the starting point.",
  "lead": "You’ve already written the logic. Give Fethr your existing Lua scripts, shared modules and sample messages to help rebuild your interfaces.",
  "steps": [
    {
      "title": "Provide your Lua",
      "body": "Start with the logic, dependencies and exceptions your interfaces use today.",
      "alt": "A sample Lua script with its shared modules, routing conditions, partner rules, mappings and exceptions highlighted."
    },
    {
      "title": "Build with AI",
      "body": "Fethr interprets your scripts and drafts new workflows. If something is missing, it asks.",
      "alt": "Lines of the script become steps in a draft workflow. A shared module is missing, so building pauses. In a separate conversation panel, Fethr asks for the module and an engineer provides it. The partner rules step lights up, the remaining steps are added and the panel closes."
    },
    {
      "title": "Review the result",
      "body": "Inspect the logic, make adjustments and test with sample messages.",
      "alt": "A sample message moves through the finished workflow from step to step and produces an output."
    }
  ],
  "draft": [
    "Draft workflow",
    "Paused for your answer",
    "Ready for your review"
  ],
  "missing": "Module not included",
  "chat": {
    "title": "Conversation",
    "ask": "This script uses a shared module that isn’t included. Can you send it so I don’t have to guess the partner rules?",
    "you": "Here it is.",
    "file": "partner.lua",
    "reply": "Thanks. Adding the partner rules now.",
    "field": "Ask Fethr"
  },
  "message": "Sample message",
  "output": "Output"
}

export const platform = {
  "heading": "Built to run in your environment.",
  "lead": "Fethr is self-hosted. Your team controls where interfaces run, how data is handled and how changes are managed.",
  "rows": [
    {
      "label": "Your infrastructure",
      "body": "Deploy Fethr within your own network or cloud environment."
    },
    {
      "label": "Your AI provider",
      "body": "Choose the provider that meets your security and compliance requirements, or run a model inside your network."
    },
    {
      "label": "Your change controls",
      "body": "Decide who can make changes and what gets published to production."
    },
    {
      "label": "Predictable execution",
      "body": "AI helps your team build. Approved mapping, filtering and routing logic runs without an AI model interpreting each message."
    }
  ]
}

export const results = {
  "edge": {
    "label": "Start with an edge case",
    "title": "No usable patient ID",
    "body": "Every ID in the message fails the partner’s rules."
  },
  "columns": [
    "What was tested",
    "Expected from the Lua",
    "Fethr preview"
  ],
  "held": "Held back",
  "same": "Same result",
  "tally": [
    {
      "n": 3,
      "text": "sent, same result"
    },
    {
      "n": 4,
      "text": "held back, as expected"
    }
  ],
  "rows": [
    {
      "test": "Preferred ID present",
      "expected": "Sends the preferred ID",
      "sent": true
    },
    {
      "test": "Preferred ID excluded",
      "expected": "Sends the backup ID",
      "sent": true
    },
    {
      "test": "Two preferred IDs",
      "expected": "Sends the first one",
      "sent": true
    },
    {
      "test": "Event not needed",
      "expected": "Held back",
      "sent": false
    },
    {
      "test": "Test message",
      "expected": "Held back",
      "sent": false
    },
    {
      "test": "Unknown site",
      "expected": "Held back",
      "sent": false
    },
    {
      "test": "No usable patient ID",
      "expected": "Held back",
      "sent": false
    }
  ]
}

export const timeline = {
  "heading": "Plan your move on your own timeline.",
  "body": [
    "With Fethr, a 15-channel migration in a single environment could be completed in about a week, provided network access and credentials are in place and your team is available to test and validate the interfaces.",
    "Run both engines in parallel, compare outputs and switch individual channels as they’re validated."
  ],
  "prep": {
    "label": "Before you start",
    "note": "Time varies",
    "items": [
      "Network access",
      "VPN and firewall rules",
      "Credentials",
      "Partner coordination"
    ]
  },
  "days": [
    "Day 1",
    "Day 2",
    "Day 3",
    "Day 4",
    "Day 5"
  ],
  "rows": [
    {
      "title": "Install and configure",
      "from": 1.03,
      "to": 1.5
    },
    {
      "title": "Export and inventory",
      "from": 1.2,
      "to": 1.99
    },
    {
      "title": "Build and review in batches",
      "from": 1.5,
      "to": 3.99
    },
    {
      "title": "Test in parallel and compare",
      "from": 2,
      "to": 5.5
    },
    {
      "title": "Switch channels in phases",
      "from": 4,
      "to": 6
    }
  ],
  "caption": "Illustrative example. Actual timing depends on interface complexity and validation requirements."
}
