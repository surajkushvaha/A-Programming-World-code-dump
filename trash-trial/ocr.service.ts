import { Injectable } from "@angular/core";
import { Core, WebViewerInstance } from "@pdftron/webviewer";
import { ApiConstant } from "app/shared/api-constant";
import { AppConstant } from "app/shared/app-constant";
import { CommonUtilService } from "app/shared/common-util.service";
import { workflowEventType } from "app/upload/file-upload.enum";
import { Subject } from "rxjs";
import { BehaviorSubject } from "rxjs";
import * as Tesseract from "tesseract.js";
import { cloneDeep } from "lodash";

@Injectable({
  providedIn: "root",
})
export class OcrService {
  /**
   * Store uploaded chunks fileData.
   * @memberof OcrService
   */
  public fileItems: any = {};
  private activeIndex = 0;
  public onFillAttributes = new Subject();
  public toggleSidePanel = new BehaviorSubject(false);
  public enableScanFilesbtn = new BehaviorSubject(true);
  public escBtnClick: boolean = false;
  public attributeList: any = [];
  public inputValueList: any = [];
  public isFromScan: boolean = false;
  public confirmedList = [];
  public unConfirmedList = [];
  public confirmationListUpdated = new BehaviorSubject(true);
  private confirmationModal = new Subject();
  public confirmationModal$ = this.confirmationModal.asObservable();
  

  private file: Subject<any> = new Subject();
  public file$ = this.file.asObservable();
  private addedAnnotations: Subject<Array<Core.Annotations.Annotation>> =
    new Subject();
  public addedAnnotations$ = this.addedAnnotations.asObservable();
  public documentLoaded = new BehaviorSubject(false);
  public wvInstance!: WebViewerInstance;
  private extractionAttributes = new Subject();
  public extractionAttributes$ = this.extractionAttributes.asObservable();
  public previousCofirmedIndex: number = -1;

  private STATUS_TYPE = {
    "Purpose of Issue": 2,
    "Status": 3,
  };
  private projectData: any;
  private spaceTypeId: string;


  
  //split exclusive
  public thumbnailSkeletons = Array(3);
  public currentAnnotation:Core.Annotations.Annotation;
  public prevAnnotation:Core.Annotations.Annotation;
  public splitingProgress = new BehaviorSubject(0);
  public textExtractionProgress = new BehaviorSubject(0);
  public splitPdfs: any = [];
  public isSplitDisabled = true;

  constructor(private util: CommonUtilService) { }

  /**
   * @function loadFile
   * @description this function load active indexed file in viewer
   * @returns void
   */
  public loadFile(): void {
    this.file.next(true);
  }

  /**
   * @function setAddedAnnotations
   * @description this function set added annotations
   * @param annotation
   * @returns void
   */
  public setAddedAnnotations(
    annotation: Array<Core.Annotations.Annotation>
  ): void {
    this.addedAnnotations.next(annotation);
  }

  /**
   * @function setActiveIndex
   * @param index
   * @description this function used for setting active index as we want to view file
   */
  public setActiveIndex(index: number): void {
    this.activeIndex = index;
  }

  public getActiveIndex(): number {
    return this.activeIndex;
  }

  public getActiveItem(): any {
    return this.fileItems.fileList[this.activeIndex];
  }

  public setConfirmationModal(data: any): void{
    this.confirmationModal.next(data)
  }
  public nextItem(): void {
    let activeIndex = this.getActiveIndex();
    if (activeIndex < this.fileItems.fileList.length - 1) {
      this.setActiveIndex(activeIndex + 1);
      this.loadFile();
    }
  }

  public prevItem(): void {
    let activeIndex = this.getActiveIndex();
    if (activeIndex > 0) {
      this.setActiveIndex(this.getActiveIndex() - 1);
      this.loadFile();
    }
  }

  public deleteAllAnnotation(annot?: Core.Annotations.Annotation) {
    if (annot) {
      this.wvInstance.Core.annotationManager.deleteAnnotation(annot);
      return;
    }
    const allAnnot = this.wvInstance.Core.annotationManager
      .getAnnotationsList()
      .filter(function (annotation) {
        return (
          !annotation.Hidden &&
          annotation.Subject == "Rectangle" &&
          ((annotation.getCustomData("editAttr") &&
            annotation.getCustomData("editAttr") == "true") ||
            (annotation.getCustomData("userDraw") &&
              annotation.getCustomData("userDraw") == "true"))
        );
      });
    allAnnot.forEach((annot) =>
      this.wvInstance.Core.annotationManager.deleteAnnotation(annot)
    );
  }

  private setExtractionAttributesProcessed(fileItem) {
    this.extractionAttributes.next(fileItem);
  }

  async processExtractionAtrribute(attributeName: string, fileItem: any) {
    let inputValueList = this.inputValueList;
    let attributedAnnot =
      fileItem.attrMap.get(attributeName)?.attributeAnnotation;
    if (!attributedAnnot) return;
    let textData = await this.getSelectedAreaText(
      fileItem.fileItem.file.rawFile as File,
      attributedAnnot
    );
    let isAvailableInDropdown =
      inputValueList && inputValueList[attributeName]
        ? inputValueList[attributeName] &&
        inputValueList[attributeName].some(
          (item) =>
            textData[0].text.split("\n").join(" ").trim().toLowerCase() ==
            item.toLowerCase()
        )
        : false;
    let valuedAttr = {
      rect: textData[0].rect,
      textData: textData[0].text.split("\n").join(" ").trim(),
      attributeName: attributeName,
      isAvailableInDropdown: isAvailableInDropdown,
    };
    let currentValues = fileItem.attrMap.get(attributeName);
    fileItem.attrMap.set(attributeName, { ...currentValues, ...valuedAttr });
    this.setExtractionAttributesProcessed(fileItem);
  }

  private async getSelectedAreaText(
    file: File,
    annotation: Core.Annotations.Annotation
  ) {
    await this.wvInstance.Core.PDFNet.initialize();
    let document = await this.wvInstance.Core.createDocument(file);
    let doc = await document.getPDFDoc();
    const getRect = annotation.getRect();
    const pageHeight = this.wvInstance.Core.documentViewer.getPageHeight(
      annotation.PageNumber
    );
    const rect = new this.wvInstance.Core.PDFNet.Rect(
      getRect.x1,
      Math.abs(pageHeight - getRect.y1),
      getRect.x2,
      Math.abs(pageHeight - getRect.y2)
    );
    return await this.textProcessing(doc, rect);
  }

  private async textProcessing(doc: Core.PDFNet.PDFDoc, Rect: any) {
    this.textExtractionProgress.next(0);
    let textDataList = [];
    let pageCount = this.isFromScan ? 1 : await doc.getPageCount();
    for (let i = 1; i <= pageCount; i++) {
      const pdfdraw = await this.wvInstance.Core.PDFNet.PDFDraw.create();
      const itr = await doc.getPageIterator(i);
      const currPage = await itr.current();
      pdfdraw.setClipRect(Rect);
      let file = await pdfdraw.exportBuffer(currPage, "PNG");
      let textdata = await this.imageProcessing(file);
      textDataList.push({
        text: textdata.text.split("\n").join(" ").trim(),
        pageNumber: i,
        rect: Rect,
      });
      this.textExtractionProgress.next(Math.round((i / pageCount) * 100));
    }
    return textDataList;
  }

  /**
   *
   * @param file //file type of ArrayBuffer [image type]
   */
  private async imageProcessing(file: any) {
    let a = await Tesseract.recognize(file);
    return a.data;
  }

  private createAnnotationForHighlight(attributeAnnot) {
    const { Annotations } = this.wvInstance.Core;
    this.deleteAllAnnotation();
    const annot = new Annotations.RectangleAnnotation({
      PageNumber: attributeAnnot.PageNumber,
      X: attributeAnnot.X,
      Y: attributeAnnot.Y,
      Width: attributeAnnot.Width,
      Height: attributeAnnot.Height,
      Subject: "Rectangle",
      StrokeColor: new Annotations.Color(0, 0, 255, 1),
    });
    annot.setCustomData("editAttr", "true");
    this.wvInstance.Core.annotationManager.addAnnotation(annot);
    this.wvInstance.Core.annotationManager.redrawAnnotation(annot);
    this.wvInstance.Core.annotationManager.jumpToAnnotation(annot, {
      zoom: "1.5",
      isSmoothScroll: true,
    });
  }

  public highlightAnnotation(attrName) {
    let attributeAnnot =
      this.getActiveItem().attrMap.get(attrName)?.attributeAnnotation;
    if (attributeAnnot) {
      this.createAnnotationForHighlight(attributeAnnot);
    }
  }

  public updateListing() {
    const previousUnConfirmedList = this.unConfirmedList.slice();
    this.confirmedList = [];
    this.unConfirmedList = [];
    this.fileItems.fileList.forEach((item: any, index) => {
      let fileData: any = {};
      fileData.fileName = item.file.name;
      fileData.isConfirmed = item.isConfirmed;
      fileData.isInProgress = item.isInProgress;
      fileData.index = index;
      const previousItem = previousUnConfirmedList.find(prevItem => prevItem.fileName === fileData.fileName); 
      fileData.isChecked = previousItem ? previousItem.isChecked :  item.isChecked || false;
    
      if (fileData.isConfirmed) {
        this.confirmedList.push(fileData);
      } else {
        this.unConfirmedList.push(fileData);
      }
    });
    if (this.unConfirmedList.length == 0) {
      this.enableScanFilesbtn.next(false);
    }
    this.confirmationListUpdated.next(true);
  }
  public onAttributeListFetched(): void {
    this.fileItems.fileList[0].attrs.forEach((item) => {
      if (
        item.inputTypeName == "Textbox" ||
        item.inputTypeName == "Dropdown list"
      ) {
        this.attributeList.push({
          attributeProperty: item,
          attributeName: item.attributeName,
          attributeId: item.attributeId,
          attributeAnnotation: null,
          isMapped: false,
          valueRequired: item.valueRequired,
        });
        // for dropdowns: eg: "Status": ["status-name1", "status-name2", ...]
        if (item.inputValueList)
          this.inputValueList[item.attributeName] = item.inputValueList.map(
            (inputValue) => inputValue.defaultName
          );
      }
    });
    this.initializeAttributesOnFile();
  }

  private initializeAttributesOnFile(): void {
    this.fileItems.fileList.forEach((fileItem) => {
      if (!fileItem.hasOwnProperty("attrMap")) {
        let attrMap = new Map();
        this.attributeList.forEach((attrItem) => {
          attrMap.set(attrItem.attributeName, {...attrItem});
        });
        fileItem.isConfirmed = false;
        fileItem.isInProgress = false;
        fileItem.attrMap = attrMap;
      }
    });
  }

  public setAttrbuteValueByIndex(
    attrName: string,
    value: string,
    index: number
  ): void {
    let ifAttrExist = this.fileItems.fileList[index].attrMap.has(attrName);
    let fileItem = this.fileItems.fileList[index];
    let isAvailableInDropdown =
      this.inputValueList && this.inputValueList[attrName]
        ? this.inputValueList[attrName] &&
        this.inputValueList[attrName].some(
          (item) => value.trim().toLowerCase() == item.toLowerCase()
        )
        : false;
    if (ifAttrExist) {
      fileItem.attrMap.get(attrName).textData = value;
      (fileItem.attrMap.get(attrName).attributeName = attrName),
        (fileItem.attrMap.get(attrName).isAvailableInDropdown =
          isAvailableInDropdown);
    } else {
      let previousValue = fileItem.attrMap.get(attrName);
      let addedValue = {
        textData: value,
        attributeName: attrName,
        isAvailableInDropdown: isAvailableInDropdown,
      };
      fileItem.attrMap.set(attrName, {
        ...previousValue,
        ...addedValue,
      });
    }
  }

  public removeAttribute(fileItem: any, attributeName?: string): void {
    if (!attributeName) {
      fileItem.attrMap.forEach((item) => {
        item.isMapped = false;
        item.textData = "";
        fileItem.rect = "";
        this.deleteAllAnnotation();
      });
      this.util.notification.info({
        theClass: "notification-sm",
        msg: "All attributes are unmapped. Please calibrate again and map.",
      });
    } else {
      let data = fileItem.attrMap.get(attributeName);
      if (!data) {
        return;
      }
      data.attributeAnnotation && this.deleteAllAnnotation(data.attributeAnnotation);
      data.textData = "";
      data.rect = null;
      data.isMapped = false;
    }
    fileItem.isConfirmed = false;
    this.updateListing();
  }

  public applyAnnotations(fileItems) {
    fileItems.forEach((item) => {
      this.fileItems.fileList[item.index]["mappedToFileIndex"] = item.index;
      this.fileItems.fileList.forEach((fileitem, itemIndex) => {
        let attrMap = new Map();
        let index;
        index =
          this.previousCofirmedIndex == -1
            ? this.activeIndex
            : this.previousCofirmedIndex;
        this.fileItems.fileList[index].attrMap.forEach((item, key) => {
          attrMap.set(key, cloneDeep(item));
          attrMap.get(key).textData = "";
        });
        if (itemIndex !== index)
          this.fileItems.fileList[itemIndex].attrMap = attrMap;
      });
    });
    this.util.notification.info({
      theClass: "notification-sm",
      msg: "Kindly be patient as we are extracting the attributes. It may take a while.",
    });
    this.initializeAnnotation();
  }

  private async initializeAnnotation() {
    let index;
    index =
      this.previousCofirmedIndex == -1
        ? this.activeIndex
        : this.previousCofirmedIndex;

    for (const [itemIndex, fileitem] of this.fileItems.fileList.entries()) {
      if (
        itemIndex !== index &&
        this.fileItems.fileList[itemIndex].mappedToFileIndex > -1
      ) {
        this.fileItems.fileList[itemIndex].isInProgress = true;
        this.updateListing();

        for (const [key, item] of this.fileItems.fileList[
          itemIndex
        ].attrMap.entries()) {
          if (item.rect) {
            await this.processExtractionAtrribute(
              key,
              this.fileItems.fileList[itemIndex]
            );
          }
        }

        this.fileItems.fileList[itemIndex].isInProgress = false;
        this.fileItems.fileList[itemIndex].isConfirmed = true;
        this.fileItems.fileList[itemIndex].mappedToFileIndex = -1;
        this.updateListing();
      }
    }
  }

  public loadListing() {
    let params = {
      currentPageNo: 1,
      recordStartFrom: 0,
      action_id: AppConstant.PROJECT_LISTING_ACTION,
      controller: ApiConstant.LISTING_CONTROLLER,
      recordBatchSize: 10,
      isFavorite: 0,
      statusId: 5,
      includeTemplates: true,
      listingType: AppConstant.PROJECT_LISTING_TYPE,
    };
    this.util.ajax({
      url: ApiConstant.LISTING_CONTROLLER,
      data: params,
      _dcId: this.fileItems.dcId,
      method: "POST",
      success: (response) => {
        if (!response.body) {
          return;
        }
        this.spaceTypeId = response.body.data[0].space_type_id;
        this.projectData = response.body.data;
      },
      error: (err) => { },
    });
  }

  public handleUnknownAttributeValue(attr) {
    return new Promise<void>((resolve, reject) => {
      let paramsObj = {
        action_id: AppConstant.ADD_NEW_STATUSDATA,
        projectId: this.fileItems.projectId,
        space_type_id: this.spaceTypeId,
        statusTypeId: this.STATUS_TYPE[attr.attributeName],
      };

      this.util.ajax({
        url: ApiConstant.ADD_NEW_STATUSDATA,
        data: paramsObj,
        _dcId: this.fileItems.dcId,
        method: "POST",
        success: (response) => {
          if (!response.body) {
            resolve();
            return;
          }
          let aclpermission = response.body.aclAdminVOList[0];
          this.addAttributeValueToList(aclpermission, attr, resolve, reject);
        },
        error: (err) => reject(err),
      });
    });
  }

  private addAttributeValueToList(aclpermission, attr, resolve, reject) {
    let userID = (window as any).USP.userID;
    let userFromList = aclpermission.aclPermissionVOList.find(
      (user) => user.id == userID.split("$$")[0]
    );
    let secondParamsObj = {
      projectId: this.fileItems.projectId,
      statusTypeId: this.STATUS_TYPE[attr.attributeName],
    };
    let apiUrl;
    let statusVO = {
      id: aclpermission.entityId,
      name: attr.textData,
      abbreviation: "",
      isEnableForReviewComment: this.projectData.find(
        (data) => data.projectID == this.fileItems.projectId
      ).enableCommentReview,
      defaultPermissionId: aclpermission.defaultPermissionId,
      newPermissions:
        userID +
        "#" +
        userFromList.permissionTypeId +
        "#" +
        userFromList.permissionGroupId,
    };

    if (attr.attributeName == "Purpose of Issue") {
      statusVO["aclObjectInitiatedActionType"] = "poiSubmitTypeCreate";
      apiUrl = ApiConstant.PROJECTS_CONTROLLER;
      secondParamsObj["action_id"] = AppConstant.SAVE_POI;
      secondParamsObj["statusVO"] = statusVO;
    } else if (attr.attributeName == "Status") {
      statusVO["aclObjectInitiatedActionType"] =
        "documentStatusSubmitTypeCreate";
      apiUrl = ApiConstant.SAVE_STATUSDATA;
      secondParamsObj["action_id"] = AppConstant.ADD_NEW_STATUSDATA;
    }
    secondParamsObj["statusVO"] = JSON.stringify([statusVO]);

    this.util.ajax({
      url: apiUrl,
      data: secondParamsObj,
      _dcId: this.fileItems.dcId,
      method: "POST",
      success: () => resolve(),
      error: (err) => reject(err),
    });
  }

  private async getSplitPDF(dataArr: any) {
    this.splitingProgress.next(0);
    await Promise.all(
      dataArr.map(async (elem: any, index: number) => {
        const pagesToExtract = elem.pageNumbers;
        if (elem.isInSequence != false && elem.pageNumbers.length > 0) {
          const getDoc =
            await this.wvInstance.Core.documentViewer.getDocument();
          const data = await getDoc.extractPages(pagesToExtract);
          const arr = new Uint8Array(data);
          const blob = new Blob([arr], { type: "application/pdf" });
          let stringVal = elem.docref + "_" + Date.now() + ".pdf";
          const file = new File([blob], stringVal, {
            type: "application/pdf",
            lastModified: new Date().getTime(),
          });
          const pdfDoc = await getDoc.getPDFDoc();
          const pdfdraw = await this.wvInstance.Core.PDFNet.PDFDraw.create();
          const itr = await pdfDoc.getPageIterator(elem.pageNumbers[0]);
          const currPage = await itr.current();

          let thumbnailBuffer = await pdfdraw.exportBuffer(currPage, "PNG");
          const thumbnailBlob = new Blob([thumbnailBuffer], {
            type: "application/pdf",
          });
          let thumbnailUrl = URL.createObjectURL(thumbnailBlob);

          let ranges: any;
          if (!elem.isTrashed) {
            ranges =
              pagesToExtract.length > 1
                ? pagesToExtract[0] +
                "-" +
                pagesToExtract[pagesToExtract.length - 1]
                : pagesToExtract[0];
          } else {
            ranges = JSON.stringify(pagesToExtract);
          }

          let rangeSequence: any = this.getRangeInSequence(pagesToExtract);

          // get the width/height of blob group generated
          let currPageDimensions = await this.getImageDimensions(thumbnailUrl);

          let fileObj: any = {
            file: file,
            range: ranges,
            docref: this.trimTextWithEllipsis(elem.docref, "docref"),
            size: file.size,
            totalPageCount: elem.pageNumbers.length,
            thumbnailUrl: thumbnailUrl,
            currPageDimensions: currPageDimensions,
            pages: pagesToExtract,
          };
          if (rangeSequence !== "false" || rangeSequence.length > 1) {
            fileObj.rangeSequence = rangeSequence;
          }
          this.splitPdfs.push(fileObj);
          this.thumbnailSkeletons.splice(this.splitPdfs.length - 1, 1, fileObj);
          this.splitingProgress.next(
            Math.round(((index + 1) / dataArr.length) * 100)
          );
        }
      })
    );
    this.splitingProgress.next(100);
    this.thumbnailSkeletons = this.thumbnailSkeletons.filter(item => !!item);
    this.enableScanFilesbtn.next(false);
  }

  private getImageDimensions(thumbnailUrl: any) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
      };

      img.src = thumbnailUrl;
    });
  }

  private getRangeInSequence(ranges: any) {
    const rangeGroups = [];
    const sortedFlatRanges = ranges
      .flat()
      .sort((a: number, b: number) => a - b);
    let currentRangeGroup = [];

    sortedFlatRanges.forEach((num: number, index: number) => {
      currentRangeGroup.push(num);

      const nextNum = sortedFlatRanges[index + 1];
      if (nextNum === undefined || nextNum - num > 1) {
        rangeGroups.push(currentRangeGroup);
        currentRangeGroup = [];
      }
    });

    const rangeSequence = rangeGroups
      .filter((range) => range.length > 1)
      .map((range) => `${range[0]} - ${range[range.length - 1]}`)
      .join(", ");

    return rangeSequence;
  }

  private trimTextWithEllipsis(textToTrim: string, textMode: string) {
    let extension = "";
    let trimmedFilename = "";
    if (textToTrim.length <= 40) return textToTrim;
    let baseText = textToTrim.substring(0, 40);
    if (textMode === "filename") {
      extension = textToTrim.substring(textToTrim.length - 3);
      trimmedFilename = baseText + "..." + extension;
    }
    if (textMode === "docref") {
      trimmedFilename = baseText + "...";
    }
    return trimmedFilename;
  }

  public async extractData(){
    if (!this.currentAnnotation) return;
    this.enableScanFilesbtn.next(true);
    this.isSplitDisabled = true;
    this.splitPdfs = [];
    let textListing = await this.getSelectedAreaText(this.getActiveItem().fileItem.file.rawFile as File,this.currentAnnotation);
    this.groupPageByContent(textListing);
  }

  private async groupPageByContent(textListing) {
    let mappedGroupData = []
    textListing.forEach((textdata) => {
      let existIndex = mappedGroupData.findIndex(
        (item) => item.docref == textdata.text
      );
      if (existIndex != -1) {
        mappedGroupData[existIndex].pageNumbers.push(textdata.pageNumber);
        mappedGroupData[existIndex].docref = textdata.text;
      } else {
        mappedGroupData.push({
          pageNumbers: [textdata.pageNumber],
          docref: textdata.text,
        });
      }
    });
    let trashedArr = [];
    mappedGroupData.forEach((item) => {
      let isInSequence = this.isInSequence(item.pageNumbers);
      item.isInSequence = isInSequence;
      !isInSequence && trashedArr.push(...item.pageNumbers);
    });
    mappedGroupData.push({
      docref: "Custom",
      pageNumbers: trashedArr,
      isTrashed: true,
    });
    await this.getSplitPDF(mappedGroupData);
  }

  
  private isInSequence(arr) {
    let flag = true;
    for (let i = 0; i < arr.length - 1; i++) {
      if (arr[i] !== arr[i + 1] - 1) {
        flag = false;
        break;
      }
    }
    return flag;
  }

  public getLatestAttributeList() {
    return  new Promise((resolve, reject) => {
      this.util.ajax({
        url: ApiConstant.UPLOAD_CONTROLLER,
        method: 'POST',
        data: {
          action_id: AppConstant.GET_FILE_ATTRIBUTES_SET,
          projectId: this.fileItems.projectId,
          folderId: this.fileItems.folderIds,
          KeyToSearchAction: "UploadController117",
          eventType: workflowEventType.UPLOAD_ONLOAD
        },
        _cdnUrl: this.util.getTabServiceUrl(this.util.TabServices.FILES),
        _dcId: this.fileItems.dcId,
        success: (response) => {
          if(!response.body)  resolve([]);
          resolve(response.body.allAttributesList);        
        },
        error: (err) => {
          this.util.notification.error({
            theClass: 'notification-sm',
            msg: 'Error while loading Attribute list!!'
          });
          reject(err)
        }
      });
    })
  }
}
