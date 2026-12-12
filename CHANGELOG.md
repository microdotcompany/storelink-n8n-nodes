# Changelog

## 0.2.0

Customer > Create now asks for the contact that identifies the customer. Pick **Email** or **Phone** under **Contact** and fill in that field, which is required. Name and the other contact moved into **Additional Fields**, so the node can no longer send a customer with no data, which Storelink rejects.

This changes the step's parameters. A Customer > Create step made with 0.1.x keeps its email, but stops sending its name and phone, and a step with only a phone stops working. Open each one and set it up again.

## 0.1.3

First release of `n8n-nodes-storelink` published from GitHub Actions with npm provenance. No code changes.

## 0.1.2

Renamed the package to the unscoped `n8n-nodes-storelink`. Under a scope with a dot, n8n could not find the nodes and every execution failed with `Unrecognized node type` ([n8n-io/n8n#41041](https://github.com/n8n-io/n8n/issues/41041)).
