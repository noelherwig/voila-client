// Local ESLint rule: a template reads signals, but it does not compute values.
// - A call outside an event binding has no arguments: `deliveries()` and
//   `deliveryTracker.isLoading()` pass, `selectedDeliveryIds().has(delivery.id)` and `format(date)`
//   fail.
// - A call is not made on the result of a call: `deliveries().values()` fails.
// - An event binding can call a method with arguments:
//   `(click)="selectionToggled.emit(delivery.id)"`.
// Review checks the logic that the rule cannot find, for example a comparison. See
// docs/code-style.md.

/**
 * Tells if a template node is inside an event binding, for example `(click)="save()"`.
 *
 * @param {any} node The template node.
 * @returns {boolean} True when an ancestor of the node is an event binding.
 */
function isInEventBinding(node) {
  for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
    if (ancestor.type === 'BoundEvent') {
      return true;
    }
  }

  return false;
}

/**
 * Tells if a template node is a call, for example `deliveries()` or `user?.name()`.
 *
 * @param {any} node The template node.
 * @returns {boolean} True when the node is a call.
 */
function isCall(node) {
  return node?.type === 'Call' || node?.type === 'SafeCall';
}

module.exports = {
  meta: {
    type: 'suggestion',
    messages: {
      callWithArguments:
        'Do not call a function with arguments in a template. Put the logic in a computed signal in the component.',
      chainedCall:
        'Do not call a method on the result of a call in a template. Put the logic in a computed signal in the component.',
    },
    schema: [],
  },
  create(context) {
    const sourceCode = context.sourceCode;

    function report(node, messageId) {
      context.report({
        loc: {
          start: sourceCode.getLocFromIndex(node.sourceSpan.start),
          end: sourceCode.getLocFromIndex(node.sourceSpan.end),
        },
        messageId,
      });
    }

    function checkCall(node) {
      if (isInEventBinding(node)) {
        return;
      }

      if (node.args.length > 0) {
        report(node, 'callWithArguments');
        return;
      }

      if (isCall(node.receiver.receiver)) {
        report(node, 'chainedCall');
      }
    }

    return { Call: checkCall, SafeCall: checkCall };
  },
};
