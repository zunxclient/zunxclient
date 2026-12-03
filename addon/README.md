# Zunx add-ons (https://zunxclient.github.io/zunxclient/addon/)

This folder is part of the Zunx Client website. Nothing else is needed: no build step.

    index.html    the store (reads addons.json)
    addons.json   the list of add-ons (id, name, desc, ver, file, sha256, icon)
    files/        the .zunx files
    create.html   creator guide, add-on terms and how to submit (Discord)

To add or update an add-on: put the `.zunx` file in `files/`, then update `ver` and `sha256` for it in `addons.json`
(PowerShell: `Get-FileHash files\<name>.zunx`). The launcher's Add-ons page points players here.
