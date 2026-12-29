// itch.io : ni pub ni SDK. Les bonus proposés contre une pub ailleurs sont donnés tout de suite.
'use strict';
const pret = Portal.init;                        // portal.js : libère le bouton Jouer à la fin du chargement
Portal.init = async function () { await pret.call(this); this.kind = 'itch'; };
Portal._ad = function (type, done) { done(true); };
