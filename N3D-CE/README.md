# N3D-CE

Neural 3D Scene Reconstruction for Clinical Environments.

[Open the live notebook](https://san9878.github.io/Research/N3D-CE/)

Quarto research notebook comparing VGGT and VGG-T³ on C3VD, SCARED and EndoNeRF. Includes documented training recipes, dataset splits, completed experiments, metric comparisons and interactive architecture walkthroughs. Original-paper results retain their own datasets and protocols.

Point clouds load on demand with every saved vertex. `publication_manifest.json` contains the exact public inventory and checksums. Raw datasets, checkpoints, environments and private working archives are excluded. EndoNeRF images and point clouds remain local; only its metrics and documentation are published.

## Update on the author's PC

Edit `G:\Kaust\Bitacora\Bitacora.qmd`, then run:

```powershell
& "G:\Kaust\Bitacora\Publicar.ps1" -SoloPreparar
& "G:\Kaust\Bitacora\Publicar.ps1"
```

The launcher renders and audits the local notebook, exports approved resources, renders the public edition and validates the publication. It commits and pushes only changes under N3D-CE. GitHub Actions builds and deploys the site.

## Build elsewhere

Requires Python 3 and Quarto. No ML inference or training is executed.

```sh
quarto render N3D-CE/Bitacora.qmd --to html
python N3D-CE/tools/build_site.py --root .
python -m http.server 8000 --directory _site
```

The 3D viewer requires WebGL2 and gzip decompression support. Release geometry when finished. The architecture walkthroughs require no GPU model, remote visualization service or dataset download.
