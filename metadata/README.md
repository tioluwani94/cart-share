# App Store draft metadata

App: **6809059306**. iOS version: **1.0**.

`en-GB` contains the approved UK marketing copy saved and read back on
27 September 2026. `en-US` contains the completed U.S. follow-up: Grocery List
name, shared subtitle, revised description/keywords/promotional text and privacy
URL. Both locales were read back exactly and the final dry run showed no changes.
Keeping both locales makes the intended scope explicit when previewing a push.

Pull current Connect state into a separate directory before future edits so
that subsequent remote changes are not overwritten by this snapshot. Validate
and inspect a dry-run before applying. These commands do not submit a release:

```sh
asc metadata validate --dir metadata
asc metadata push --app 6809059306 --version 1.0 --platform IOS --dir metadata --dry-run
asc metadata push --app 6809059306 --version 1.0 --platform IOS --dir metadata
```

The [listing record](../docs/APP_STORE_LISTING.md) and
[Goldie record](../goldie/README.md) contain verification and asset history.
