.pragma library

// Two or more screens: each has its own range of ten groups (1-9, 11-19, 21-29, ...), and the
// number shown is the group's place in that range, so every screen counts from 1.

function number(group) {
    return group % 10;
}

function base(group) {
    return group - group % 10;
}

function groupOf(wsId) {
    return wsId > 0 && wsId % 100 !== 0 ? wsId % 100 : -1;
}

// hyprsubs' state ({groups: [{group, subs, windows}]}) limited to the workspaces on one screen.
// A workspace whose screen Quickshell doesn't know yet counts for the screen it was made on.
function groupsOn(state, workspaces, screenName, focusedName) {
    const onScreen = {};
    for (const ws of workspaces)
        onScreen[ws.id] = (ws.monitor?.name ?? focusedName) === screenName;

    const out = [];
    for (const g of state?.groups ?? []) {
        const subs = g.subs.filter(s => onScreen[(s - 1) * 100 + g.group] === true);
        if (subs.length > 0)
            out.push(Object.assign({}, g, {
                "subs": subs
            }));
    }
    return out;
}
