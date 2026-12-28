// itch.io : ni pub ni SDK. Les bonus proposés contre une pub ailleurs sont donnés tout de suite.
'use strict';
Portal.init = async function () { this.kind = 'itch'; this.ready = true; };
Portal._ad = function (type, done) { done(true); };
