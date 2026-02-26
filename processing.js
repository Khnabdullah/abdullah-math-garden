var model;

async function loadModel() {
  model = await tf.loadGraphModel("TFJS/model.json"); 
}

function predictImage(){
    // console.log('processing....')

    let image = cv.imread(canvas);
    cv.cvtColor(image, image, cv.COLOR_RGBA2GRAY, 0);
    cv.threshold(image, image, 175,255,cv.THRESH_BINARY);      // This code make the writing on canvas whiter

    // Finding Contours
    let contours = new cv.MatVector();
    let hierarchy = new cv.Mat();
    cv.findContours(image, contours, hierarchy, cv.RETR_CCOMP,cv.CHAIN_APPROX_SIMPLE);
    
    // boundingRectangle and cropping image
    let cnt = contours.get(0);
    let rect = cv.boundingRect(cnt);
    image = image.roi(rect);

    var height = image.rows;     // Current height, width of the image
    var width = image.cols;

    // Resizing the image
    if (height > width){
      height = 20;
      const scale_factor = image.rows / height;
      width = Math.round(image.cols/scale_factor);
    }
    else{
      width = 20
      scale_factor = image.cols / width;
      height = Math.round(image.rows / scale_factor)
    }

    let newSize = new cv.Size(width, height);
    cv.resize(image,image,newSize, 0, 0, cv.INTER_AREA)
   
    // Adding Padding
    const LEFT = Math.ceil(4 + (20-width)/2);
    const RIGHT = Math.floor(4 + (20-width)/2);
    const TOP = Math.ceil(4 + (20-height)/2);
    const BOTTOM = Math.floor(4 + (20-height)/2);
    // console.log(`top: ${TOP}, bottom: ${BOTTOM} , left: ${LEFT} , Right: ${RIGHT}`);  
    
    const BLACK = new cv.Scalar(0,0,0,0);
    cv.copyMakeBorder(image, image, TOP, BOTTOM, LEFT, RIGHT, cv.BORDER_CONSTANT, BLACK);

    // Center of Mass
    cv.findContours(image, contours, hierarchy, cv.RETR_CCOMP,cv.CHAIN_APPROX_SIMPLE);
    cnt = contours.get(0);
    const Moments = cv.moments(cnt, false);

    const cx = Moments.m10 / Moments.m00;
    const cy = Moments.m01 / Moments.m00;
    // console.log(`M00: ${Moments.m00}, cx: ${cx}, cy: ${cy}`);

    const X_SHIFT = Math.round(image.cols/2.0 - cx)
    const Y_SHIFT = Math.round(image.rows/2.0 - cy)

    newSize = new cv.Size(image.rows,image.cols);
    let M = cv.matFromArray(2, 3, cv.CV_64FC1, [1, 0, X_SHIFT, 0, 1, Y_SHIFT]);
    cv.warpAffine(image,image,M,newSize,cv.INTER_LINEAR, cv.BORDER_CONSTANT, BLACK);

    // Normalizing Pixel Values
    let pixelValues = image.data; 
    // console.log(`pixel values : ${pixelValues}`);

    pixelValues = Float32Array.from(pixelValues)   // Converting to floating 

    pixelValues = pixelValues.map(function(item){
      return item / 255.0;
    });

    // console.log(`scaled array : ${pixelValues}`);

    // Making tensors
    const X = tf.tensor([pixelValues]);
    // console.log(`Shape of Tensor: ${X.shape}`);
    // console.log(`dtype of Tensor: ${X.dtype}`);

    const result = model.predict(X);
    result.print();
    // console.log(tf.memory());

    const output = result.dataSync()[0];

    //Testing only (delete Later)
    // const outputCanvas = document.createElement('CANVAS');   // Creating a canvas for testing purpose 
    // cv.imshow(outputCanvas, image);         // displaying the canvas
    // document.body.appendChild(outputCanvas);

    // Cleanup
    image.delete();
    contours.delete();
    cnt.delete();
    hierarchy.delete();
    M.delete(); 
    X.dispose();
    result.dispose();

    return output;
}




// Below code tells that wait until opencv loads completely
cv.onRuntimeInitialized = async () => {
    // console.log("OpenCV ready");

    prepareCanvas();  // ✅ canvas exists
    await loadModel(); // ✅ model ready
};