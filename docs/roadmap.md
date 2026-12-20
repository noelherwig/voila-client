# Roadmap

This file lists the work that the project owner decided to do later. Each item tells what we
would do with more time, and why we did not do it now. The ideas that nobody has decided on are in
[ideas.md](ideas.md).

The scope of this version is the brief: a user selects an order file and asks questions about late
deliveries per branch or per carrier.

| Improvement        | What we would do                                                                                                                                                   | Why it is not in this version                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Login              | Replace the access code with a login and a user account on the server.                                                                                             | A login takes more time than the case allows. The access code protects the API budget for now. |
| Generated contract | Let the server publish an OpenAPI schema. Generate the client types from it with `--root-types --root-types-no-schema-prefix` (ADR-0008). Let CI find differences. | The contract has one endpoint. The e2e scenarios find a contract that no longer matches.       |
| Design system      | Review, test and document the UI components one time in a design system.                                                                                           | A design system is a separate product. ADR-0001 accepts the generated Spartan components.      |
